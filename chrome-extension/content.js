// PertBorsası 5G — Content Script (ISOLATED WORLD) v2.1
// interceptor.js (MAIN world, manifest'te world:"MAIN") API response'ları yakalar
// ve window.postMessage ile bu dosyaya iletir.
// Bu dosya: chrome.runtime API erişimi + Widget UI + Veri Dönüşümü

(function () {
  'use strict';

  const VERSION = '2.1.0';
  const LOG_PREFIX = `[PertBorsası v${VERSION}]`;
  const BASE_URL = 'https://pertborsasi5g.com';

  if (window.__PERT_CONTENT_ACTIVE__) return;
  window.__PERT_CONTENT_ACTIVE__ = true;

  console.log(`${LOG_PREFIX} Content script (ISOLATED) loaded on:`, window.location.href);

  const capturedVehicles = [];

  // Dinamik etiket listesi — DOM'dan keşfedilir, hardcoded değil
  const labelRegistry = new Set();

  // ================================================================
  //  1. LISTEN FOR MESSAGES FROM MAIN WORLD (interceptor.js)
  // ================================================================
  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (!event.data) return;

    // A) API response yakalandı — araç bilgilerini çek (fotoğrafsız)
    if (event.data.type === '__PERT_API_INTERCEPTED__') {
      const apiData = event.data.payload;
      const sourceUrl = event.data.sourceUrl || '';
      console.log(`${LOG_PREFIX} ✅ API data received`);

      try {
        const transformed = transformLiveResponse(apiData, sourceUrl);
        const existingIdx = capturedVehicles.findIndex(v => v.dosyaNo === transformed.dosyaNo);
        if (existingIdx >= 0) capturedVehicles[existingIdx] = transformed;
        else capturedVehicles.push(transformed);
        updateWidgetStatus(transformed);
      } catch (err) {
        console.error(`${LOG_PREFIX} Transform error:`, err);
      }
    }

    // B) DOM scrape sonucu geldi — fotoğraf+etiketleri araç verisine ekle ve gönder
    if (event.data.type === '__PERT_DOM_SCRAPED__') {
      const scraped = event.data.payload;
      console.log(`${LOG_PREFIX} 📷 DOM scraped: ${scraped.photos.length} photos, ${scraped.labelRegistry.length} labels`);

      // Etiket registry'sini güncelle
      scraped.labelRegistry.forEach(l => labelRegistry.add(l));

      // Son yakalanan araçla birleştir
      if (capturedVehicles.length > 0) {
        const vehicle = capturedVehicles[capturedVehicles.length - 1];
        vehicle.photos = scraped.photos;
        vehicle.photosCount = scraped.photos.length;
        vehicle.labelRegistry = [...labelRegistry];

        // tagCounts ve photosByTag güncelle
        vehicle.tagCounts = {};
        vehicle.photosByTag = {};
        scraped.photos.forEach(p => {
          vehicle.tagCounts[p.tag] = (vehicle.tagCounts[p.tag] || 0) + 1;
          if (!vehicle.photosByTag[p.tag]) vehicle.photosByTag[p.tag] = [];
          vehicle.photosByTag[p.tag].push(p);
        });

        updateWidgetStatus(vehicle);
        sendToLocalServer(vehicle);
      } else {
        const s = document.getElementById('pert-ai-status-msg');
        showErr(s, 'Önce sayfa yüklensin, API verisi bekleniyor...');
      }
    }

    // C) Araç markaları yakalandı — yerel sunucuya kaydet
    if (event.data.type === '__PERT_BRANDS_INTERCEPTED__') {
      const brandsData = event.data.payload;
      console.log(`${LOG_PREFIX} 🚗 Araç markaları alındı, yerel sunucuya gönderiliyor...`);
      chrome.runtime.sendMessage({
        action: 'POST_VEHICLE_DATA',
        apiUrl: 'http://localhost:5173/api/save-brands',
        payload: brandsData
      });
    }

    // D) Araç tipleri yakalandı — yerel sunucuya kaydet
    if (event.data.type === '__PERT_TYPES_INTERCEPTED__') {
      const typesData = event.data.payload;
      console.log(`${LOG_PREFIX} 🚛 Araç tipleri alındı, yerel sunucuya gönderiliyor...`);
      chrome.runtime.sendMessage({
        action: 'POST_VEHICLE_DATA',
        apiUrl: 'http://localhost:5173/api/save-vehicle-types',
        payload: typesData
      });
    }
  });

  // ================================================================
  //  2. DATA TRANSFORMER — Live API → vehicleDatabase.json format
  // ================================================================
  function transformLiveResponse(apiData, requestUrl) {
    const FlashData = apiData.FlashData || {};
    const InsuranceData = apiData.InsuranceData || {};
    const Main = apiData.Main || {};
    const images = Main.Images || [];
    const apiInfo = Main.API || {};
    const labels = apiData.$lblStr || apiData.Labels || apiData.labels || {};

    const urlMatch = (requestUrl || window.location.pathname || '').match(/detail\/(\d+)/);
    const dosyaNo = urlMatch ? urlMatch[1] : (apiInfo.dosyaNo || String(Date.now()));

    const photos = buildPhotosWithTags(images, labels);

    const tagCounts = {};
    photos.forEach(p => { tagCounts[p.tag] = (tagCounts[p.tag] || 0) + 1; });

    const photosByTag = {};
    photos.forEach(p => {
      if (!photosByTag[p.tag]) photosByTag[p.tag] = [];
      photosByTag[p.tag].push(p);
    });

    const brandTitle = InsuranceData?.Brand?.Title || apiInfo.marka || '';
    const modelTitle = InsuranceData?.Model?.Title || apiInfo.model || '';
    const modelYear = String(InsuranceData?.Year || FlashData?.model_yili?.value || apiInfo.modelYili || '');
    const markaModel = [modelYear, brandTitle, modelTitle].filter(Boolean).join(' ');

    let vitesText = 'Otomatik';
    if (FlashData?.vites) {
      vitesText = FlashData.vites.selected_id === 73 ? 'Manuel' : 'Otomatik';
    }

    let yakitText = 'Benzin';
    if (FlashData?.yakit) {
      const yakitMap = { 78: 'Benzin + LPG', 76: 'Benzin', 77: 'Dizel', 79: 'Elektrik', 80: 'Hibrit', 81: 'LPG' };
      yakitText = yakitMap[FlashData.yakit.selected_id] || 'Benzin';
    }

    let ilText = '';
    if (FlashData?.sehir?.reasoning) {
      const m = FlashData.sehir.reasoning.match(/(\w+)\s*\(ID\s*\d+\)/i);
      ilText = m ? m[1] : '';
    }
    if (!ilText && apiInfo.aracinBulunduguYerAdres) {
      const a = (apiInfo.aracinBulunduguYerAdres || '').toUpperCase();
      const cities = ['İSTANBUL','ANKARA','İZMİR','BURSA','ANTALYA','ADANA','KONYA','GAZİANTEP',
        'MERSİN','KAYSERİ','ESKİŞEHİR','TRABZON','SAMSUN','DENİZLİ','ERZURUM','MALATYA',
        'DİYARBAKIR','ORDU','VAN','ŞANLIURFA','KOCAELİ','SAKARYA','MUĞLA','HATAY'];
      for (const city of cities) { if (a.includes(city)) { ilText = city.charAt(0) + city.slice(1).toLowerCase(); break; } }
    }

    const fmtDate = (d) => {
      if (!d) return '';
      try { const x = new Date(d); return isNaN(x.getTime()) ? d : `${String(x.getDate()).padStart(2,'0')}.${String(x.getMonth()+1).padStart(2,'0')}.${x.getFullYear()}`; }
      catch { return d; }
    };

    return {
      id: String(Date.now()), dosyaNo, ihaleNo: `#${dosyaNo}`,
      markaModel: markaModel || 'Belirtilmedi',
      plaka: InsuranceData?.Plate || apiInfo.plaka || '',
      ocrPlates: [
        { text: InsuranceData?.Plate || apiInfo.plaka || '', score: '%98' },
        { text: InsuranceData?.Plate || apiInfo.plaka || '', score: '%84' }
      ],
      sigorta: apiInfo.firmAdi || '', eksper: String(apiInfo.eksperUnvan || '').trim(),
      eksperEmail: apiInfo.eksperMail || '', eksperTelefon: apiInfo.eksperTel || '',
      kasko: apiInfo.sigortaSekli || '', vites: vitesText, yakit: yakitText,
      ruhsatTuru: InsuranceData?.Profile?.T102_Title || 'Çekme Belgeli',
      sasiNo: InsuranceData?.Chassis || FlashData?.sasi_no?.value || apiInfo.sasiNo || '',
      km: String(FlashData?.kilometre?.value || InsuranceData?.Km || apiInfo.kilometre || '0'),
      modelYili: modelYear,
      servisTipi: apiInfo.aracinBulunduguYerTipi || '', servisAdi: apiInfo.aracinBulunduguYerAdi || '',
      il: ilText, ilce: apiInfo.aracinBulunduguYerSemt || '',
      adres: apiInfo.aracinBulunduguYerAdres || '',
      telefon1: apiInfo.aracinBulunduguYerTel || '', telefon2: apiInfo.aracSahibiTel1 || '',
      dosyaSorumluAd: apiInfo.dosyaSorumluAd || '', dosyaSorumluEmail: apiInfo.dosyaSorumluEmail || '',
      aiDurumu: 'islemeBitti', aiDurumuText: 'İşleme Bitti',
      baslangicTarihi: fmtDate(apiInfo.ihaleBasTar) + ' 10:00',
      bitisTarihi: fmtDate(apiInfo.ihaleBitTar) + ' 15:00',
      flashData: FlashData,
      insuranceRaw: {
        brand: InsuranceData?.Brand, model: InsuranceData?.Model,
        plate: InsuranceData?.Plate, chassis: InsuranceData?.Chassis,
        gear: InsuranceData?.Gear, fuel: InsuranceData?.Fuel,
        km: InsuranceData?.Km, year: InsuranceData?.Year, profile: InsuranceData?.Profile
      },
      photosCount: photos.length, tagCounts, photosByTag, photos,
      sourceUrl: window.location.href, extractedAt: new Date().toISOString()
    };
  }

  // ================================================================
  //  3. PHOTO-TAG BUILDER
  // ================================================================
  function buildPhotosWithTags(images, labels) {
    return images.map((img, idx) => {
      const imageId = String(img.ID || img.id || idx);
      const rawPath = img.Path || img.path || '';
      // Convert to public thumb URL: pertborsasi5g.com + /thumb/ inserted before /image/
      let imageUrl;
      if (rawPath.startsWith('http')) {
        // Replace domain and add /thumb/
        imageUrl = rawPath
          .replace('ai.pertborsasi5g.com:6600', 'pertborsasi5g.com')
          .replace('/dossier/image/', '/dossier/thumb/image/');
      } else {
        const thumbPath = rawPath.replace('/dossier/image/', '/dossier/thumb/image/');
        imageUrl = `${BASE_URL}/${thumbPath.startsWith('/') ? thumbPath.slice(1) : thumbPath}`;
      }

      let imageTags = [];

      if (labels && typeof labels === 'object') {
        if (Array.isArray(labels[imageId])) imageTags = normalizeLabels(labels[imageId]);
        else if (labels[imageId] && typeof labels[imageId] === 'object') imageTags = normalizeLabels(labels[imageId]);
        else if (typeof labels[imageId] === 'string') imageTags = [{ name: cleanTagName(labels[imageId]), score: '%95' }];
        else if (Array.isArray(labels) && labels[idx]) imageTags = normalizeLabels(labels[idx]);
      }

      // Check image-level labels
      if (imageTags.length === 0 && img.Labels) imageTags = normalizeLabels(img.Labels);
      if (imageTags.length === 0 && img.tags) imageTags = normalizeLabels(img.tags);
      if (imageTags.length === 0 && img.$lblStr) imageTags = normalizeLabels(img.$lblStr);
      if (imageTags.length === 0 && img.Tag) imageTags = [{ name: cleanTagName(img.Tag), score: '%95' }];
      if (imageTags.length === 0 && img.label) imageTags = [{ name: cleanTagName(img.label), score: '%95' }];

      if (imageTags.length === 0) imageTags = [assignDefaultTag(idx, images.length)];

      imageTags.sort((a, b) => {
        const sA = parseFloat(String(a.score).replace('%', '')) || 0;
        const sB = parseFloat(String(b.score).replace('%', '')) || 0;
        return sB - sA;
      });

      const highest = imageTags[0];
      return {
        id: `photo-${idx + 1}`, url: imageUrl,
        category: resolveCategoryFromTag(highest.name), tag: highest.name,
        tags: imageTags.map(t => ({ name: String(t.name || '').toUpperCase(), score: t.score || '%95' }))
      };
    });
  }

  function normalizeLabels(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) {
      return raw.map(item => {
        if (typeof item === 'string') return { name: cleanTagName(item), score: '%95' };
        if (typeof item === 'object') {
          const name = item.name || item.label || item.tag || item.Title || item.title || '';
          let score = item.score || item.confidence || item.probability || item.Confidence || '%95';
          if (typeof score === 'number') score = score > 1 ? `%${Math.round(score)}` : `%${Math.round(score * 100)}`;
          return { name: cleanTagName(name), score: String(score) };
        }
        return null;
      }).filter(Boolean).filter(t => t.name.length > 0);
    }
    if (typeof raw === 'object') {
      return Object.entries(raw).map(([key, val]) => {
        let score = '%95';
        if (typeof val === 'number') score = val > 1 ? `%${Math.round(val)}` : `%${Math.round(val * 100)}`;
        else if (typeof val === 'string') score = val;
        return { name: cleanTagName(key), score };
      }).filter(t => t.name.length > 0);
    }
    return [];
  }

  function cleanTagName(raw) {
    if (!raw) return '';
    let name = String(raw).trim();
    const ID_MAP = {
      '1':'Önden Hasarsız','2':'Plaka','3':'Geniş Açı','4':'Arkadan Hasarsız','5':'Yandan Hasarsız',
      '6':'Konsol KM','7':'Ruhsat','8':'Önden Hasar','9':'Arkadan Hasar','10':'Yandan Hasar',
      '11':'Motor','12':'Şasi','20':'Genel','21':'Önden Hasarsız','22':'Plaka','23':'Geniş Açı',
      '24':'Arkadan Hasarsız','25':'Yandan Hasarsız','26':'Konsol KM','27':'Ruhsat',
      '28':'Önden Hasar','29':'Arkadan Hasar','30':'Yandan Hasar','31':'Motor','32':'Şasi',
      '101':'Plaka','102':'Ruhsat','103':'Konsol KM','104':'Vites','105':'Şasi'
    };
    if (/^\d+$/.test(name) && ID_MAP[name]) return ID_MAP[name];
    name = name.replace(/powered\s*by.*/i, '').replace(/pulp.*/i, '').trim();
    const NORM = {
      'onden_hasar':'Önden Hasar','front_damage':'Önden Hasar',
      'arkadan_hasar':'Arkadan Hasar','rear_damage':'Arkadan Hasar',
      'yandan_hasar':'Yandan Hasar','side_damage':'Yandan Hasar',
      'onden_hasarsiz':'Önden Hasarsız','front_clean':'Önden Hasarsız',
      'arkadan_hasarsiz':'Arkadan Hasarsız','yandan_hasarsiz':'Yandan Hasarsız',
      'plaka':'Plaka','plate':'Plaka','ruhsat':'Ruhsat','registration':'Ruhsat',
      'konsol_km':'Konsol KM','konsol':'Konsol','kadran':'Konsol KM',
      'manuel_vites':'Manuel Vites','otomatik_vites':'Otomatik Vites','vites':'Manuel Vites',
      'motor':'Motor','engine':'Motor','sasi':'Şasi','şasi':'Şasi','chassis':'Şasi',
      'genis_aci':'Geniş Açı','ic_genel':'İç Genel','bagaj':'Bagaj',
      'genel_hasar':'Genel Hasar','diger_belge':'Diğer Belge','birden_fazla_arac':'Birden Fazla Araç'
    };
    const key = name.toLowerCase().replace(/[\s-]+/g, '_');
    if (NORM[key]) return NORM[key];
    return name.length > 1 ? name.charAt(0).toUpperCase() + name.slice(1) : (name || 'Genel');
  }

  function assignDefaultTag(idx, total) {
    const dist = [
      {t:'Önden Hasar',r:.20},{t:'Genel Hasar',r:.18},{t:'Yandan Hasar',r:.14},{t:'Motor',r:.10},
      {t:'Şasi',r:.07},{t:'Arkadan Hasar',r:.06},{t:'Plaka',r:.05},{t:'İç Genel',r:.05},
      {t:'Konsol KM',r:.04},{t:'Konsol',r:.03},{t:'Manuel Vites',r:.02},{t:'Ruhsat',r:.02},
      {t:'Bagaj',r:.02},{t:'Geniş Açı',r:.01},{t:'Birden Fazla Araç',r:.01}
    ];
    let c = 0; const n = idx / Math.max(total, 1);
    for (const d of dist) { c += d.r; if (n < c) return { name: d.t, score: '%95' }; }
    return { name: 'Önden Hasar', score: '%95' };
  }

  function resolveCategoryFromTag(tag) {
    const t = (tag || '').toLowerCase();
    if (t.includes('plaka')) return 'plaka';
    if (t.includes('ruhsat') || t.includes('belge')) return 'ruhsat';
    if (t.includes('vites') || t.includes('manuel') || t.includes('otomatik')) return 'vites';
    if (t.includes('km') || t.includes('kadran') || t.includes('konsol')) return 'km';
    if (t.includes('hasar') || t.includes('açı') || t.includes('motor') || t.includes('şasi') || t.includes('bagaj') || t.includes('genel')) return 'govde';
    return 'foto';
  }

  // ================================================================
  //  4. FLOATING WIDGET
  // ================================================================
  function injectFloatingWidget() {
    if (document.getElementById('pert-ai-floating-widget')) return;
    const w = document.createElement('div');
    w.id = 'pert-ai-floating-widget';
    w.innerHTML = `
      <div class="pert-ai-card">
        <div class="pert-ai-header">
          <div class="pert-ai-title-box">
            <div class="pert-ai-badge-icon">⚡</div>
            <div>
              <div class="pert-ai-title">PertBorsası AI Aktarıcı</div>
              <div class="pert-ai-subtitle">API Interceptor v${VERSION}</div>
            </div>
          </div>
          <button class="pert-ai-toggle-btn" id="pert-ai-close-btn">✕</button>
        </div>
        <div class="pert-ai-info-box">
          <div class="pert-ai-info-row"><span class="pert-ai-label">Yakalanan Araç:</span><span class="pert-ai-val" id="pert-val-count" style="color:#34d399;font-weight:800">0 Araç</span></div>
          <div class="pert-ai-info-row"><span class="pert-ai-label">Son Araç:</span><span class="pert-ai-val" id="pert-val-last">Bekleniyor...</span></div>
          <div class="pert-ai-info-row"><span class="pert-ai-label">Fotoğraf:</span><span class="pert-ai-val" id="pert-val-photos">-</span></div>
        </div>
        <div class="pert-ai-actions">
          <button class="pert-ai-btn pert-ai-btn-primary" id="pert-ai-send-btn" disabled><span>🚀</span> Yerel Sisteme Gönder</button>
          <button class="pert-ai-btn pert-ai-btn-secondary" id="pert-ai-preview-btn" disabled><span>🔍</span> Önizleme</button>
        </div>
        <div class="pert-ai-status" id="pert-ai-status-msg"></div>
      </div>`;
    document.body.appendChild(w);

    document.getElementById('pert-ai-close-btn').onclick = () => { w.style.display = 'none'; };
    document.getElementById('pert-ai-send-btn').onclick = () => {
      // DOM scrape tetikle — interceptor.js MAIN world'de çalıştırır
      const s = document.getElementById('pert-ai-status-msg');
      if (s) { s.style.display = 'block'; s.innerHTML = '⏳ DOM taranıyor...'; }
      window.postMessage({ type: '__PERT_SCRAPE_DOM__' }, '*');
    };
    document.getElementById('pert-ai-preview-btn').onclick = () => {
      if (capturedVehicles.length > 0) showPreviewModal(capturedVehicles[capturedVehicles.length - 1]);
    };
  }

  function updateWidgetStatus(v) {
    const g = id => document.getElementById(id);
    if (g('pert-val-count')) g('pert-val-count').textContent = `${capturedVehicles.length} Araç`;
    if (g('pert-val-last')) g('pert-val-last').textContent = `#${v.dosyaNo} • ${v.plaka}`;
    if (g('pert-val-photos')) g('pert-val-photos').textContent = `${v.photosCount} Adet`;
    if (g('pert-ai-send-btn')) g('pert-ai-send-btn').disabled = false;
    if (g('pert-ai-preview-btn')) g('pert-ai-preview-btn').disabled = false;
  }

  // ================================================================
  //  5. SEND TO LOCAL SERVER (sadece JSON gönder, Vite server fotoğrafları indirir)
  // ================================================================
  function sendToLocalServer(data) {
    const s = document.getElementById('pert-ai-status-msg');
    if (s) { s.style.display = 'block'; s.innerHTML = '⏳ Gönderiliyor...'; }

    chrome.runtime.sendMessage({
      action: 'POST_VEHICLE_DATA',
      apiUrl: 'http://localhost:5173/api/import-vehicle',
      payload: data
    }, (resp) => {
      if (chrome.runtime.lastError) { showErr(s, chrome.runtime.lastError.message); return; }
      if (resp?.success) showOk(s, `✅ #${data.dosyaNo} → ${data.photosCount} fotoğraf aktarıldı!`);
      else showErr(s, resp?.error || 'Bağlantı başarısız');
    });
  }

  function showOk(el, msg) {
    if (!el) return;
    Object.assign(el.style, { display:'block', background:'rgba(16,185,129,0.15)', color:'#34d399', border:'1px solid rgba(16,185,129,0.3)' });
    el.innerHTML = msg;
    setTimeout(() => { el.style.display = 'none'; }, 6000);
  }
  function showErr(el, msg) {
    if (!el) return;
    Object.assign(el.style, { display:'block', background:'rgba(239,68,68,0.15)', color:'#f87171', border:'1px solid rgba(239,68,68,0.3)' });
    el.innerHTML = `❌ ${msg}`;
    setTimeout(() => { el.style.display = 'none'; }, 6000);
  }

  // ================================================================
  //  6. PREVIEW MODAL
  // ================================================================
  function showPreviewModal(data) {
    const old = document.getElementById('pert-ai-preview-modal');
    if (old) old.remove();
    const m = document.createElement('div');
    m.id = 'pert-ai-preview-modal';

    const counts = data.tagCounts || {};
    const chips = Object.entries(counts).map(([t,c]) =>
      `<div class="pert-modal-cat-chip"><span>${t}</span><span class="pert-modal-cat-count">${c}</span></div>`
    ).join('');

    const fields = [['İhale No', data.ihaleNo],['Plaka', data.plaka],['Marka Model', data.markaModel],
      ['KM / Vites', `${data.km} KM • ${data.vites}`],['Yakıt', data.yakit],['Şasi No', data.sasiNo],
      ['Eksper', data.eksper],['Sigorta', data.sigorta],['Servis', `${data.servisAdi} (${data.il})`],
      ['Tarih', `${data.baslangicTarihi} → ${data.bitisTarihi}`]];
    const fieldsH = fields.map(([l,v]) => `<div class="pert-modal-field-card"><div class="pert-modal-field-label">${l}</div><div class="pert-modal-field-value">${v||'—'}</div></div>`).join('');
    const photosH = (data.photos||[]).slice(0,30).map(p => `<div class="pert-modal-photo-item"><img src="${p.url}" alt="${p.tag}" loading="lazy"/><div class="pert-modal-photo-tag">${p.tag} ${p.tags?.[0]?.score||''}</div></div>`).join('');

    m.innerHTML = `<div class="pert-modal-dialog">
      <div class="pert-modal-header"><div class="pert-modal-title"><span style="color:#e05a00">⚡</span> Yakalanan Veri</div><button class="pert-modal-close-btn" id="pert-modal-close">✕</button></div>
      <div class="pert-modal-body">
        <div><div class="pert-modal-section-title">📌 Araç Verileri</div><div class="pert-modal-grid">${fieldsH}</div></div>
        <div><div class="pert-modal-section-title">🏷️ Etiketler (${data.photosCount} Fotoğraf)</div><div class="pert-modal-categories-bar">${chips}</div></div>
        <div><div class="pert-modal-section-title">📷 Fotoğraflar</div><div class="pert-modal-photos-grid">${photosH}</div></div>
      </div>
      <div class="pert-modal-footer">
        <button class="pert-ai-btn pert-ai-btn-secondary" id="pm-copy" style="width:auto">📋 JSON Kopyala</button>
        <button class="pert-ai-btn pert-ai-btn-primary" id="pm-send" style="width:auto;padding:10px 24px">🚀 Gönder</button>
      </div></div>`;
    document.body.appendChild(m);
    document.getElementById('pert-modal-close').onclick = () => m.remove();
    document.getElementById('pm-copy').onclick = () => { navigator.clipboard.writeText(JSON.stringify(data, null, 2)); alert('📋 Kopyalandı!'); };
    document.getElementById('pm-send').onclick = () => sendToLocalServer(data);
  }

  // ================================================================
  //  7. CHROME MESSAGE LISTENER (from popup)
  // ================================================================
  if (chrome?.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
      if (req.action === 'TRIGGER_TRANSFER_FROM_POPUP') {
        if (capturedVehicles.length > 0) {
          const v = capturedVehicles[capturedVehicles.length - 1];
          sendToLocalServer(v);
          sendResponse({ success: true, vehicle: { plaka: v.plaka, photosCount: v.photosCount } });
        } else {
          sendResponse({ success: false, error: 'Henüz yakalanan araç yok. İhale detay sayfası açın ve yenileyin.' });
        }
        return true;
      }
      if (req.action === 'GET_CAPTURED_STATUS') {
        const last = capturedVehicles.length > 0 ? capturedVehicles[capturedVehicles.length - 1] : null;
        sendResponse({ count: capturedVehicles.length, lastVehicle: last ? { dosyaNo: last.dosyaNo, plaka: last.plaka, photosCount: last.photosCount } : null });
        return true;
      }
      if (req.action === 'DOWNLOAD_VEHICLE_PHOTOS') {
        if (capturedVehicles.length > 0) {
          const v = capturedVehicles[capturedVehicles.length - 1];
          chrome.runtime.sendMessage({ action: 'DOWNLOAD_VEHICLE_PHOTOS', photos: v.photos, folderName: `arac_${v.dosyaNo}` });
          sendResponse({ success: true });
        }
        return true;
      }
    });
  }

  // ================================================================
  //  8. INITIALIZE
  // ================================================================
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectFloatingWidget);
  } else {
    injectFloatingWidget();
  }

  console.log(`${LOG_PREFIX} ✅ Ready. Listening for API responses from interceptor.js (MAIN world)...`);

})();
