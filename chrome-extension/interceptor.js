// PertBorsası 5G — MAIN WORLD Interceptor + DOM Scraper
// manifest.json'da world: "MAIN" — sayfanın kendi JS context'inde çalışır

(function () {
  'use strict';

  if (window.__PERT_FETCH_INTERCEPTOR__) return;
  window.__PERT_FETCH_INTERCEPTOR__ = true;

  const LOG = '[PertBorsası MAIN]';

  // ---- PATCH fetch() — API response'ları yakala ----
  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    const response = await originalFetch.apply(this, args);
    try {
      const clone = response.clone();
      const ct = clone.headers.get('content-type') || '';
      if (ct.includes('json') && clone.ok) {
        clone.text().then(text => {
          try { checkAndPost(JSON.parse(text), args[0]); } catch (e) {}
        }).catch(() => {});
      }
    } catch (e) {}
    return response;
  };

  // ---- PATCH XHR ----
  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this.__pertUrl = url;
    return origOpen.apply(this, [method, url, ...rest]);
  };
  XMLHttpRequest.prototype.send = function (...args) {
    this.addEventListener('load', function () {
      try {
        let data;
        if (this.responseType === '' || this.responseType === 'text') data = JSON.parse(this.responseText);
        else if (this.responseType === 'json') data = this.response;
        if (data) checkAndPost(data, this.__pertUrl);
      } catch (e) {}
    });
    return origSend.apply(this, args);
  };

  // ---- API response fingerprint check ----
  function checkAndPost(data, url) {
    const urlStr = String(url || '');

    if (data && data.Success === true && data.Main && Array.isArray(data.Main.Images) && data.Main.Images.length > 0) {
      console.log(LOG, '✅ API captured:', data.Main.Images.length, 'images');
      window.postMessage({ type: '__PERT_API_INTERCEPTED__', payload: data, sourceUrl: urlStr }, '*');
    }

    if (urlStr.includes('collect-data/brands') && data && (data.Data || Array.isArray(data))) {
      console.log(LOG, '🚗 Araç markaları yakalandı!');
      window.postMessage({ type: '__PERT_BRANDS_INTERCEPTED__', payload: data, sourceUrl: urlStr }, '*');
    }

    if (urlStr.includes('collect-data/vehicle-types') && data && (data.Data || Array.isArray(data))) {
      console.log(LOG, '🚛 Araç tipleri yakalandı!');
      window.postMessage({ type: '__PERT_TYPES_INTERCEPTED__', payload: data, sourceUrl: urlStr }, '*');
    }
  }

  // ================================================================
  //  DOM SCRAPER — butona basıldığında content.js tetikler
  // ================================================================
  window.addEventListener('message', async (event) => {
    if (event.source !== window) return;
    if (event.data?.type === '__PERT_SCRAPE_DOM__') {
      console.log(LOG, '🔍 DOM scraping başlatıldı (otomatik scroll ile lazy-load tetikleniyor)...');
      await autoScrollPage();
      const result = scrapPhotosFromDOM();
      window.postMessage({ type: '__PERT_DOM_SCRAPED__', payload: result }, '*');
    }
  });

  async function autoScrollPage() {
    return new Promise((resolve) => {
      const distance = 800;
      const delay = 40;
      let totalHeight = 0;
      const timer = setInterval(() => {
        const scrollHeight = document.body.scrollHeight;
        window.scrollBy(0, distance);
        totalHeight += distance;

        if (totalHeight >= scrollHeight) {
          clearInterval(timer);
          window.scrollTo(0, 0);
          setTimeout(resolve, 100);
        }
      }, delay);
    });
  }


  function scrapPhotosFromDOM() {
    // Fotoğraf img'lerini URL pattern'ına göre bul
    const allImgs = document.querySelectorAll('img[src*="pertborsasi5g.com"][src*="viewer/dossier"]');
    const photoMap = new Map(); // URL (sans query) -> photo object (deduplicate)
    const allLabels = new Set();

    console.log(LOG, `📷 ${allImgs.length} DOM fotoğraf ögesi inceleniyor...`);

    allImgs.forEach((img) => {
      const rawUrl = img.src;
      if (!rawUrl) return;

      // Base URL sans query string for deduplication
      const cleanUrl = rawUrl.split('?')[0];

      // Görselden yukarı tırmanarak etiket span'larını içeren DİŞ ana kartı bul
      let card = img.parentElement;
      while (card && card !== document.body && card.parentElement !== document.body) {
        // Eğer bu parent içerisinde etiket span'ları veya aspect- / rounded-2xl sınıfları varsa ana karttır
        if (card.querySelector('span') || (card.className && typeof card.className === 'string' && (card.className.includes('aspect-') || card.className.includes('rounded-2xl')))) {
          break;
        }
        card = card.parentElement;
      }
      if (!card) card = img.parentElement;

      // Etiketleri çek
      const tags = [];
      const allSpans = card.querySelectorAll('span');
      
      allSpans.forEach(span => {
        const scoreSpan = span.querySelector('span');
        let name = '';
        let score = '';

        if (scoreSpan) {
          score = scoreSpan.textContent.trim();
          name = span.textContent.replace(scoreSpan.textContent, '').trim();
        } else if (span.textContent.includes('%')) {
          score = span.textContent.trim();
        } else if (span.children.length === 0) {
          const txt = span.textContent.trim();
          if (txt && !txt.includes('%') && txt.length >= 2 && txt.length <= 40 && !txt.includes('Güvenilirlik')) {
            name = txt;
          }
        }

        if (name && name.length >= 2 && !name.startsWith('%')) {
          const cleanedName = name.replace(/\s*\d+$/, '').trim();
          // Sadece geçerli, en az 2 harfli etiketleri kabul et
          if (cleanedName && cleanedName.length >= 2 && !cleanedName.startsWith('%')) {
            tags.push({ name: cleanedName, score: score || '%95' });
            allLabels.add(cleanedName);
          }
        }
      });

      // YEDEK MEKANİZMA: img.alt kullan
      if (tags.length === 0 && img.alt) {
        const altText = img.alt.trim();
        if (altText && !/^fotoğraf\s*\d+/i.test(altText) && !/^vehicle/i.test(altText)) {
          const cleanedAlt = altText.replace(/\s*\d+$/, '').trim();
          if (cleanedAlt && cleanedAlt.length >= 2) {
            tags.push({ name: cleanedAlt, score: '%95' });
            allLabels.add(cleanedAlt);
          }
        }
      }

      // Skora göre sırala
      tags.sort((a, b) => {
        const sA = parseFloat(a.score.replace('%', '')) || 0;
        const sB = parseFloat(b.score.replace('%', '')) || 0;
        return sB - sA;
      });

      const topTag = tags.length > 0 ? tags[0].name : 'Etiketsiz';

      const photoObj = {
        url: rawUrl,
        tag: topTag,
        tags,
        category: resolveCategory(topTag)
      };

      // DEDUPLICATION: Eğer o URL daha önce eklendiyse ve yeni bulunan nesnede ETİKET VARSA eskisinin yerine yaz
      if (!photoMap.has(cleanUrl)) {
        photoMap.set(cleanUrl, photoObj);
      } else {
        const existing = photoMap.get(cleanUrl);
        if (existing.tag === 'Etiketsiz' && photoObj.tag !== 'Etiketsiz') {
          photoMap.set(cleanUrl, photoObj);
        }
      }
    });

    const photos = Array.from(photoMap.values()).map((p, idx) => ({
      id: `photo-${idx + 1}`,
      ...p
    }));

    console.log(LOG, `✅ Benzersiz ${photos.length} fotoğraf, ${allLabels.size} etiket çekildi.`);
    console.log(LOG, '🏷️ Etiketler:', [...allLabels].join(', '));

    return {
      photos,
      labelRegistry: [...allLabels],
      scrapedAt: new Date().toISOString()
    };
  }

  function resolveCategory(tag) {
    const t = (tag || '').toLowerCase();
    if (t.includes('plaka')) return 'plaka';
    if (t.includes('ruhsat')) return 'ruhsat';
    if (t.includes('vites') || t.includes('manuel') || t.includes('otomatik')) return 'vites';
    if (t.includes('km') || t.includes('kadran') || t.includes('konsol')) return 'km';
    if (t.includes('belge') || t.includes('diğer') || t.includes('diger')) return 'diger';
    return 'foto';
  }


  console.log(LOG, '✅ Interceptor + DOM Scraper hazır.');
})();
