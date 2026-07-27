import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  CreditCardOutlined, 
  FileTextOutlined, 
  SettingOutlined, 
  DashboardOutlined, 
  AppstoreOutlined, 
  FolderOutlined, 
  PictureOutlined,
  EllipsisOutlined,
  CheckCircleOutlined,
  CheckOutlined
} from '@ant-design/icons';
import { Modal, message } from 'antd';
import VehicleSubheader from './vehicle-detail/VehicleSubheader';
import VehiclePhotosTab from './vehicle-detail/VehiclePhotosTab';
import VehiclePlakaTab from './vehicle-detail/VehiclePlakaTab';
import VehicleRuhsatTab from './vehicle-detail/VehicleRuhsatTab';
import VehicleVitesTab from './vehicle-detail/VehicleVitesTab';
import VehicleKmTab from './vehicle-detail/VehicleKmTab';
import VehicleGaleriTab from './vehicle-detail/VehicleGaleriTab';
import VehicleDigerTab from './vehicle-detail/VehicleDigerTab';
import { deleteVehiclePhoto } from '../services/vehicleDbService';

const TAG_ID_MAP = {
  '1': 'Önden Hasarsız',
  '2': 'Plaka',
  '3': 'Geniş Açı',
  '4': 'Arkadan Hasarsız',
  '5': 'Yandan Hasarsız',
  '6': 'Konsol KM',
  '7': 'Ruhsat',
  '8': 'Önden Hasar',
  '9': 'Arkadan Hasar',
  '10': 'Yandan Hasar',
  '11': 'Motor',
  '12': 'Şasi',
  '20': 'Genel',
  '21': 'Önden Hasarsız',
  '22': 'Plaka',
  '23': 'Geniş Açı',
  '24': 'Arkadan Hasarsız',
  '25': 'Yandan Hasarsız',
  '26': 'Konsol KM',
  '27': 'Ruhsat',
  '28': 'Önden Hasar',
  '29': 'Arkadan Hasar',
  '30': 'Yandan Hasar',
  '31': 'Motor',
  '32': 'Şasi',
  '101': 'Plaka',
  '102': 'Ruhsat',
  '103': 'Konsol KM',
  '104': 'Vites',
  '105': 'Şasi'
};

const resolveTagName = (raw) => {
  if (!raw) return 'Önden Hasar';
  let name = String(raw).trim();
  if (/^\d+$/.test(name) && TAG_ID_MAP[name]) return TAG_ID_MAP[name];
  name = name.replace(/powered\s*by.*/i, '').replace(/pulp.*/i, '').trim();
  const NORM = {
    'onden_hasar': 'Önden Hasar', 'front_damage': 'Önden Hasar',
    'arkadan_hasar': 'Arkadan Hasar', 'rear_damage': 'Arkadan Hasar',
    'yandan_hasar': 'Yandan Hasar', 'side_damage': 'Yandan Hasar',
    'onden_hasarsiz': 'Önden Hasarsız', 'front_clean': 'Önden Hasarsız',
    'arkadan_hasarsiz': 'Arkadan Hasarsız', 'yandan_hasarsiz': 'Yandan Hasarsız',
    'plaka': 'Plaka', 'plate': 'Plaka', 'ruhsat': 'Ruhsat', 'registration': 'Ruhsat',
    'konsol_km': 'Konsol KM', 'konsol': 'Konsol', 'kadran': 'Konsol KM',
    'manuel_vites': 'Manuel Vites', 'otomatik_vites': 'Otomatik Vites', 'vites': 'Manuel Vites',
    'motor': 'Motor', 'engine': 'Motor', 'sasi': 'Şasi', 'şasi': 'Şasi', 'chassis': 'Şasi',
    'genis_aci': 'Geniş Açı', 'ic_genel': 'İç Genel', 'bagaj': 'Bagaj',
    'genel_hasar': 'Genel Hasar', 'diger_belge': 'Diğer Belge', 'birden_fazla_arac': 'Birden Fazla Araç'
  };
  const key = name.toLowerCase().replace(/[\s-]+/g, '_');
  if (NORM[key]) return NORM[key];
  return name.length > 1 ? name.charAt(0).toUpperCase() + name.slice(1) : name;
};

const getHighestScoreTag = (tags, defaultTag = 'Önden Hasar') => {
  const defaultMapped = resolveTagName(defaultTag);

  if (!tags || !Array.isArray(tags) || tags.length === 0) {
    return { name: defaultMapped, score: '%95' };
  }

  let highest = tags[0];
  let maxScore = -1;

  tags.forEach(item => {
    const rawScore = typeof item === 'object' ? (item.score || item.confidence || item.probability) : '%95';
    let numeric = 95;

    if (typeof rawScore === 'number') {
      numeric = rawScore > 1 ? rawScore : rawScore * 100;
    } else if (typeof rawScore === 'string') {
      const parsed = parseFloat(rawScore.replace('%', ''));
      if (!isNaN(parsed)) numeric = parsed;
    }

    if (numeric > maxScore) {
      maxScore = numeric;
      highest = item;
    }
  });

  if (typeof highest === 'string') {
    return { name: resolveTagName(highest), score: '%95' };
  }

  return {
    name: resolveTagName(highest.name || highest.label || defaultTag),
    score: highest.score || '%95'
  };
};

export default function VehicleDetailView({ vehicle, onBack }) {
  // Navigation & Filter States
  const [activeCategory, setActiveCategory] = useState('foto');
  const [activeTagPill, setActiveTagPill] = useState('TÜMÜ');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentVehicle, setCurrentVehicle] = useState(vehicle);

  useEffect(() => {
    setCurrentVehicle(vehicle);
  }, [vehicle]);

  // Delete photo handler — removes photo permanently from DB and disk
  const handleDeletePhoto = useCallback((photoToDelete) => {
    if (!photoToDelete) return;
    const photoId = photoToDelete.id;
    const photoUrl = photoToDelete.url;
    const dosyaNo = String(currentVehicle?.dosyaNo || currentVehicle?.id || '').replace(/^#/, '');

    Modal.confirm({
      title: 'Fotoğrafı Sil',
      content: 'Bu fotoğrafı veritabanından ve diskten tamamen silmek istediğinize emin misiniz? Tüm alt sekmelerden kaldırılacaktır.',
      okText: 'Evet, Sil',
      okType: 'danger',
      cancelText: 'Vazgeç',
      onOk: async () => {
        const result = await deleteVehiclePhoto(dosyaNo, photoId, photoUrl);
        if (result?.success) {
          message.success('Fotoğraf tamamen silindi.');
          if (result.vehicle) {
            setCurrentVehicle(result.vehicle);
          } else {
            setCurrentVehicle(prev => ({
              ...prev,
              photos: (prev.photos || []).filter(p => p.id !== photoId && p.url !== photoUrl)
            }));
          }
        } else {
          message.error(result?.error || 'Silme işlemi başarısız oldu.');
        }
      }
    });
  }, [currentVehicle]);

  const [isApproved, setIsApproved] = useState(false);
  const [toastNotice, setToastNotice] = useState(null);

  const showToast = (text) => {
    setToastNotice({ text });
    setTimeout(() => setToastNotice(null), 3500);
  };

  const handleApproveAll = async () => {
    setIsApproved(true);
    showToast('Tüm araç bilgileri onaylandı! Statü: İhale Sisteme Aktarıldı');

    try {
      const v = currentVehicle || {};
      const dosyaNoText = v?.dosyaNo ? String(v.dosyaNo).replace(/^#/, '') : '';

      const payload = {
        dosyaNo: dosyaNoText,
        ihaleNo: `#${dosyaNoText}`,
        statu: 'İhale Sisteme Aktarıldı',
        aiDurumu: 'islemeBitti',
        aiDurumuText: 'İşleme Bitti'
      };

      const res = await fetch('/api/import-vehicle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      let updatedObj = null;
      if (data?.success && data.vehicle) {
        updatedObj = data.vehicle;
      } else {
        updatedObj = {
          ...v,
          ...payload
        };
      }

      setCurrentVehicle(updatedObj);
      if (typeof onUpdateVehicle === 'function') {
        onUpdateVehicle(updatedObj);
      }
    } catch (e) {
      console.error('Error approving vehicle:', e);
      const fallbackObj = {
        ...(currentVehicle || {}),
        statu: 'İhale Sisteme Aktarıldı'
      };
      setCurrentVehicle(fallbackObj);
      if (typeof onUpdateVehicle === 'function') {
        onUpdateVehicle(fallbackObj);
      }
    }
  };

  // Dynamic Browser Window Title Update
  useEffect(() => {
    const v = currentVehicle;
    const dosyaNo = v?.dosyaNo ? (String(v.dosyaNo).startsWith('#') ? v.dosyaNo : `#${v.dosyaNo}`) : (v?.ihaleNo || '#2026111024092-0');
    const vehicleName = v?.markaModel || v?.title || v?.name || 'Araç Detayı';
    
    const catMap = {
      foto: 'Fotoğraflar',
      plaka: 'Plaka İşlemleri',
      ruhsat: 'Ruhsat',
      vites: 'Vites',
      km: 'KM & Kadran',
      govde: 'Galeri Düzenle',
      diger: 'Diğer Bilgiler'
    };

    const catName = catMap[activeCategory] || 'Detay';
    document.title = `${catName} | ${dosyaNo} ${vehicleName} - Pert Borsası 5G`;
  }, [currentVehicle, activeCategory]);

  // Subheader Fixed Metadata (Binds directly to Live Vehicle JSON)
  const subheaderData = useMemo(() => {
    const v = currentVehicle;
    return {
      dosyaNo: v?.dosyaNo ? (String(v.dosyaNo).startsWith('#') ? v.dosyaNo : `#${v.dosyaNo}`) : (v?.ihaleNo || '#2026111024092-0'),
      title: v?.markaModel || v?.title || v?.name || '2011 SSANGYONG KYRON M200 XDI 2.0 4X4 5/AT',
      plakaInfo: v?.plaka || v?.plate || '34 CVS 214',
      plaka: v?.plaka || v?.plate || '34 CVS 214',
      hasarInfo: v?.hasarInfo || v?.hasarDurumu || 'Şanzıman / Gövde Hasarlı',
      policeInfo: v?.policeInfo || v?.kasko || v?.sigorta || 'Anadolu Sigorta Poliçesi',
      belgeInfo: v?.belgeInfo || v?.ruhsatTuru || 'Çekme Belgeli',
      ocrPlates: v?.ocrPlates || [],
      km: v?.km || '0',
      vites: v?.vites || 'Otomatik',
      yakit: v?.yakit || 'Benzin',
      sasiNo: v?.sasiNo || '',
      modelYili: v?.modelYili || '',
      sigorta: v?.sigorta || '',
      eksper: v?.eksper || '',
      flashData: v?.flashData || null,
      insuranceRaw: v?.insuranceRaw || null,
    };
  }, [currentVehicle]);

  // Master Photos Collection with All Preserved AI Tags
  const rawPhotos = useMemo(() => {
    const photosList = currentVehicle?.photos?.length > 0 ? currentVehicle.photos.map((p, idx) => {
      const photoUrl = typeof p === 'string' ? p : (p.url || p.src || p.link || '');
      const rawTag = typeof p === 'object' ? (p.tag || p.label || 'Önden Hasar') : 'Önden Hasar';
      const rawCategory = typeof p === 'object' ? (p.category || 'foto') : 'foto';
      
      const highestTag = getHighestScoreTag(p.tags, rawTag);
      
      let preservedTags = [];
      if (p.tags && Array.isArray(p.tags) && p.tags.length > 0) {
        preservedTags = p.tags.map(t => {
          if (typeof t === 'string') return { name: t.toUpperCase(), score: '%95' };
          return { name: String(t.name || t.label || t.tag || '').toUpperCase(), score: t.score || '%95' };
        });
      } else {
        preservedTags = [highestTag];
      }

      return {
        id: p.id ? `${p.id}` : `photo-${idx + 1}`,
        url: photoUrl,
        category: rawCategory,
        tag: highestTag.name,
        tags: preservedTags
      };
    }) : [];

    return photosList;
  }, [currentVehicle]);


  // Dynamic Photo Tag Extraction
  const tagPills = useMemo(() => {
    const counts = { 'TÜMÜ': rawPhotos.length };
    rawPhotos.forEach(p => {
      const tagLabel = String(p.tag || 'Önden Hasar');
      if (!tagLabel.toUpperCase().includes('POWERED')) {
        counts[tagLabel] = (counts[tagLabel] || 0) + 1;
      }
    });

    return Object.keys(counts).map(label => ({
      label,
      count: counts[label]
    }));
  }, [rawPhotos]);

  // Filtered Photos for Gallery View
  const filteredPhotos = useMemo(() => {
    return rawPhotos.filter(photo => {
      const tagUpper = String(photo.tag || '').toUpperCase();
      const matchesTag = activeTagPill === 'TÜMÜ' || 
        tagUpper === activeTagPill.toUpperCase();
      const matchesSearch = !searchQuery || 
        tagUpper.includes(searchQuery.toUpperCase());
      return matchesTag && matchesSearch;
    });
  }, [rawPhotos, activeTagPill, searchQuery]);

  // Dynamic Left Sidebar Category Counts calculation
  const categoryCounts = useMemo(() => {
    const counts = { plaka: 0, ruhsat: 0, vites: 0, km: 0, govde: 0, diger: 0 };
    rawPhotos.forEach(p => {
      const cat = String(p.category || '').toLowerCase();
      const tag = String(p.tag || '').toLowerCase();

      if (cat === 'plaka' || tag.includes('plaka')) counts.plaka++;
      else if (cat === 'ruhsat' || tag.includes('ruhsat')) counts.ruhsat++;
      else if (cat === 'vites' || tag.includes('vites')) counts.vites++;
      else if (cat === 'km' || tag.includes('km') || tag.includes('kadran')) counts.km++;
      else if (cat === 'govde' || tag.includes('hasar') || tag.includes('gövde') || tag.includes('motor') || tag.includes('şasi') || tag.includes('açı')) counts.govde++;
      else counts.diger++;
    });
    return counts;
  }, [rawPhotos]);

  const categories = [
    { id: 'foto', label: 'Fotoğraflar', icon: <PictureOutlined />, count: rawPhotos.length },
    { id: 'plaka', label: 'Plaka İşlemleri', icon: <CreditCardOutlined />, count: categoryCounts.plaka },
    { id: 'ruhsat', label: 'Ruhsat', icon: <FileTextOutlined />, count: categoryCounts.ruhsat },
    { id: 'vites', label: 'Vites', icon: <SettingOutlined />, count: categoryCounts.vites },
    { id: 'km', label: 'KM & Kadran', icon: <DashboardOutlined />, count: categoryCounts.km },
    { id: 'govde', label: 'Galeri Düzenle', icon: <AppstoreOutlined />, count: categoryCounts.govde || rawPhotos.length },
    { id: 'diger', label: 'Diğer', icon: <EllipsisOutlined />, count: categoryCounts.diger },
  ];

  return (
    <div className="relative w-full min-h-screen bg-[#f4f6f9] flex flex-col font-sans select-none">
      
      {/* Toast Overlay with YouTube-style Traveling Light Beam Border */}
      {toastNotice && (
        <div className="toast-traveling-border">
          <div 
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: '#e67e22',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              fontWeight: 'bold',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(230,126,34,0.35)'
            }}
          >
            ✓
          </div>
          <span>{toastNotice.text}</span>
        </div>
      )}
      
      {/* AMBIENT CONTINUOUS ORANGE BACKGROUND SHADOW CIRCLES */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* 1. TOP-LEFT LARGE CIRCLE (~30% VISIBLE) */}
        <div 
          aria-hidden="true" 
          className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-orange-400/25 via-amber-400/15 to-transparent blur-[120px] opacity-80"
        />

        {/* 2. CENTER-RIGHT BOTTOM LARGE CIRCLE */}
        <div 
          aria-hidden="true" 
          className="absolute top-[45%] -right-24 w-[650px] h-[650px] rounded-full bg-gradient-to-tl from-amber-400/20 via-orange-400/15 to-transparent blur-[130px] opacity-75"
        />
      </div>

      <div className="relative z-10 w-full flex-1 flex">
        
        {/* LEFT SIDEBAR (CATEGORY MENU) */}
        <aside className="w-56 bg-white/85 backdrop-blur-md border-r border-slate-200/80 flex flex-col justify-between shrink-0 shadow-2xs min-h-screen">
          <div className="p-3 space-y-1">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setActiveTagPill('TÜMÜ');
                  }}
                  className={`relative flex items-center justify-between w-full px-3 py-2.5 rounded-xl group transition-all cursor-pointer ${
                    isActive ? 'text-[#e67e22]' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  {isActive && (
                    <div className="absolute inset-0 bg-[#e67e22]/10 dark:bg-[#e67e22]/15 rounded-xl border border-[#e67e22]/20 transition-all"></div>
                  )}
                  <div className="relative z-10 flex items-center gap-3">
                    <span className={`text-lg transition-colors ${isActive ? 'text-[#e67e22]' : 'text-slate-400 group-hover:text-slate-600'}`}>
                      {cat.icon}
                    </span>
                    <span className={`text-[15px] font-medium transition-colors ${isActive ? 'text-[#e67e22] font-semibold' : 'text-slate-600 group-hover:text-slate-900'}`}>
                      {cat.label}
                    </span>
                  </div>
                  {isActive && (
                    <div className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#e67e22]"></div>
                  )}
                </button>
              );
            })}

            {/* CUSTOM CONFIRM ALL BUTTON UNDER DİĞER */}
            <div className="pt-2 px-1">
              <button
                onClick={handleApproveAll}
                className={`w-full px-3.5 py-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2.5 cursor-pointer transition-all duration-500 ease-out shadow-xs ${
                  isApproved 
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/30 scale-[1.02]' 
                    : 'bg-slate-50 hover:bg-slate-100/90 text-slate-700 border-slate-300 hover:border-slate-400'
                }`}
              >
                {isApproved ? (
                  <>
                    <CheckOutlined className="text-base text-white animate-bounce" />
                    <span>Onaylandı</span>
                  </>
                ) : (
                  <>
                    <CheckCircleOutlined className="text-base text-slate-500" />
                    <span>Tümünü Onayla</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="p-4 text-[10px] text-slate-400 border-t border-slate-100 font-mono">
            v2.0.0 beta
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 overflow-y-auto p-6 space-y-5">
          
          {/* MODULAR REUSABLE SUBHEADER */}
          <VehicleSubheader 
            subheaderData={subheaderData}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onBack={onBack}
          />

          {/* ================= CATEGORY 1: FOTOĞRAFLAR ================= */}
          {activeCategory === 'foto' && (
            <VehiclePhotosTab 
              tagPills={tagPills}
              activeTagPill={activeTagPill}
              setActiveTagPill={setActiveTagPill}
              filteredPhotos={filteredPhotos}
              onDeletePhoto={handleDeletePhoto}
            />
          )}

          {/* ================= CATEGORY 2: PLAKA İŞLEMLERİ ================= */}
          {activeCategory === 'plaka' && (
            <VehiclePlakaTab 
              vehicleData={subheaderData}
              plakaPhotos={rawPhotos.filter(p => {
                const str = JSON.stringify(p).toUpperCase();
                return str.includes('PLAKA') || String(p.category || '').toLowerCase() === 'plaka' || String(p.tag || '').toUpperCase().includes('PLAKA');
              })}
              vehicle={currentVehicle}
              onUpdateVehicle={(updated) => setCurrentVehicle(updated)}
            />
          )}

          {/* ================= CATEGORY 3: RUHSAT ================= */}
          {activeCategory === 'ruhsat' && (
            <VehicleRuhsatTab 
              vehicleData={subheaderData}
              ruhsatPhotos={rawPhotos.filter(p => {
                const tagUpper = String(p.tag || '').toUpperCase();
                const catLower = String(p.category || '').toLowerCase();
                // "Diğer Belge" vb. etiket içeren fotoğrafları Ruhsat sekmesinden kesinlikle hariç tut
                if (tagUpper.includes('BELGE') && !tagUpper.includes('RUHSAT')) return false;
                return catLower === 'ruhsat' || tagUpper.includes('RUHSAT');
              })}
              vehicle={currentVehicle}
              onUpdateVehicle={(updated) => setCurrentVehicle(updated)}
            />
          )}

          {/* ================= CATEGORY 4: VİTES ================= */}
          {activeCategory === 'vites' && (
            <VehicleVitesTab 
              vehicleData={subheaderData}
              vitesPhotos={rawPhotos.filter(p => {
                const str = JSON.stringify(p).toUpperCase();
                return str.includes('VİTES') || str.includes('VITES') || str.includes('OTOMATİK') || str.includes('MANUEL') || String(p.category || '').toLowerCase() === 'vites';
              })}
              vehicle={currentVehicle}
              onUpdateVehicle={(updated) => setCurrentVehicle(updated)}
            />
          )}

          {/* ================= CATEGORY 5: KM & KADRAN ================= */}
          {activeCategory === 'km' && (
            <VehicleKmTab 
              vehicleData={subheaderData}
              kmPhotos={rawPhotos.filter(p => {
                const str = JSON.stringify(p).toUpperCase();
                return str.includes('KM') || str.includes('KADRAN') || String(p.category || '').toLowerCase() === 'km';
              })}
              vehicle={currentVehicle}
              onUpdateVehicle={(updated) => setCurrentVehicle(updated)}
            />
          )}

          {/* ================= CATEGORY 6: GALERİ DÜZENLE ================= */}
          {activeCategory === 'govde' && (
            <VehicleGaleriTab 
              rawPhotos={rawPhotos}
              vehicle={currentVehicle}
              onUpdateVehicle={(updated) => setCurrentVehicle(updated)}
              onDeletePhoto={handleDeletePhoto}
            />
          )}

          {/* ================= CATEGORY 7: DİĞER BİLGİLER ================= */}
          {activeCategory === 'diger' && (
            <VehicleDigerTab 
              vehicleData={subheaderData}
              vehicle={currentVehicle}
              onUpdateVehicle={(updated) => setCurrentVehicle(updated)}
            />
          )}

        </main>
      </div>
    </div>
  );
}
