import React, { useState } from 'react';
import { 
  DashboardOutlined, 
  ThunderboltOutlined, 
  SafetyOutlined, 
  CheckOutlined, 
  EyeOutlined, 
  CloseOutlined 
} from '@ant-design/icons';
import { Modal, message } from 'antd';
import PhotoLightboxModal from './PhotoLightboxModal';

export default function VehicleKmTab({ vehicleData, kmPhotos, vehicle, onUpdateVehicle }) {
  const [kmValue, setKmValue] = useState(vehicleData?.km || '29695');
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [toastNotice, setToastNotice] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const showToast = (text, type = 'success') => {
    setToastNotice({ text, type });
    setTimeout(() => setToastNotice(null), 3500);
  };

  React.useEffect(() => {
    const v = vehicle || vehicleData;
    if (v?.km) {
      setKmValue(v.km);
    }
  }, [vehicleData, vehicle]);

  const handleSaveKm = async (val = kmValue) => {
    setIsSaving(true);
    try {
      const v = vehicle || vehicleData;
      const dosyaNoText = v?.dosyaNo ? String(v.dosyaNo).replace(/^#/, '') : '';
      const payload = {
        dosyaNo: dosyaNoText,
        ihaleNo: `#${dosyaNoText}`,
        km: val
      };

      const res = await fetch('/api/import-vehicle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data?.success) {
        if (data.vehicle && typeof onUpdateVehicle === 'function') {
          onUpdateVehicle(data.vehicle);
        } else if (typeof onUpdateVehicle === 'function') {
          onUpdateVehicle({
            ...(vehicle || vehicleData),
            ...payload
          });
        }
        showToast(`Kilometre (${val} KM) veritabanına başarıyla kaydedildi!`);
      } else {
        showToast(data?.error || 'Kaydetme başarısız oldu.', 'error');
      }
    } catch (e) {
      console.error('Error saving km info:', e);
      showToast('Kaydetme sırasında bir hata oluştu.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // High Quality Kadran Photos Set matching screenshot
  const photosToDisplay = kmPhotos && kmPhotos.length > 0 ? kmPhotos : [
    {
      id: 'km-1',
      url: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800&auto=format&fit=crop&q=80',
      tags: [{ name: 'KONSOL KM', score: '%94' }]
    },
    {
      id: 'km-2',
      url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80',
      tags: [{ name: 'KONSOL', score: '%84' }, { name: 'İÇ GENEL', score: '%61' }]
    }
  ];

  return (
    <div className="space-y-6 select-none">
      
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

      {/* TOP BANNER CARD */}
      <div className="bg-emerald-50/60 p-5 rounded-xl border border-emerald-100 shadow-2xs flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl shadow-sm shrink-0">
          <DashboardOutlined />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900 tracking-tight">KM & Kadran</h2>
          <p className="text-sm text-slate-500 font-normal mt-0.5">Araç kilometresini fotoğraflardan doğrulayarak onaylayınız.</p>
        </div>
      </div>

      {/* TWO COLUMN MAIN CONTENT AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ================= LEFT COLUMN: KADRAN FOTOĞRAFLARI (6 COLS) ================= */}
        <div className="lg:col-span-6 space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <div className="w-1.5 h-4 bg-emerald-600 rounded-full"></div>
            <span>Kadran Fotoğrafları</span>
          </h3>

          <div className="grid grid-cols-2 gap-4">
            {photosToDisplay.map((photo, idx) => (
              <div 
                key={photo.id || idx}
                onClick={() => setPreviewPhoto(photo)}
                className="group relative rounded-xl overflow-hidden bg-slate-900 border border-slate-200/90 shadow-2xs hover:shadow-lg transition-all duration-300 cursor-pointer aspect-[4/3]"
              >
                <img src={photo.url} alt="Kadran Görseli" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 opacity-80 pointer-events-none" />

                {/* AI TAG BADGES OVERLAY (TOP-LEFT) */}
                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1 z-10 pointer-events-none max-w-[90%]">
                  {photo.tags?.map((t, tIdx) => (
                    <div 
                      key={tIdx}
                      className="px-2 py-0.5 rounded-md bg-slate-900/90 backdrop-blur-md border border-white/20 text-[10px] font-extrabold text-white tracking-wider flex items-center gap-1 shadow-sm uppercase leading-tight"
                    >
                      <span className="text-white font-bold">{t.name}</span>
                      {t.score && <span className="text-emerald-400 font-mono">{t.score}</span>}
                    </div>
                  ))}
                </div>

                {/* HOVER EYE ICON */}
                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white text-xs">
                    <EyeOutlined />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ================= RIGHT COLUMN: KM DOĞRULAMA (6 COLS) ================= */}
        <div className="lg:col-span-6 space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <div className="w-1.5 h-4 bg-emerald-600 rounded-full"></div>
            <span>KM Doğrulama</span>
          </h3>

          <div className="space-y-4">
            
            {/* FLASH ÖNERİSİ CARD */}
            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-5 space-y-3 relative shadow-2xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center text-base shadow-sm shrink-0">
                    <ThunderboltOutlined />
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-amber-600 tracking-wider flex items-center gap-1.5">
                      <span>FLASH ÖNERİSİ</span>
                      <span>•</span>
                      <span className="text-emerald-600 font-mono">%99</span>
                    </div>
                    <div className="text-xl font-bold font-mono text-slate-900 flex items-baseline gap-1">
                      <span>{vehicleData?.km || '29.695'}</span>
                      <span className="text-xs font-semibold text-slate-500 font-sans">km</span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-sm text-amber-900/80 font-normal leading-relaxed">
                OCR, sigorta işlenmiş ve sigorta orijinal verilerindeki kilometre değerleri tutarlıdır ve aracın yaşına göre mantıklıdır.
              </p>

              <div className="pt-1">
                <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-700 font-semibold text-xs inline-flex items-center gap-1.5 border border-emerald-200/80">
                  <CheckOutlined />
                  <span>Seçili</span>
                </span>
              </div>
            </div>

            {/* SİGORTA VERİSİ CARD */}
            <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-5 space-y-3 relative shadow-2xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center text-base shadow-sm shrink-0">
                    <SafetyOutlined />
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                      Sigorta Verisi
                    </div>
                    <div className="text-xl font-bold font-mono text-slate-900 flex items-baseline gap-1">
                      <span>{vehicleData?.km || '29.695'}</span>
                      <span className="text-xs font-semibold text-slate-500 font-sans">km</span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-sm text-blue-900/80 font-normal">
                Sigorta şirketinden gelen kilometre bilgisi
              </p>

              <div>
                <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-700 font-semibold text-xs inline-flex items-center gap-1.5 border border-emerald-200/80">
                  <CheckOutlined />
                  <span>Seçili</span>
                </span>
              </div>
            </div>

            {/* KİLOMETRE INPUT & OCR OKUMALARI DISPLAY BOX */}
            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-2xs space-y-4">
              
              {/* INPUT DISPLAY */}
              <div className="space-y-1.5">
                <label className="text-sm font-normal text-slate-600 tracking-wide">Kilometre</label>
                <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-3 flex items-center justify-between shadow-inner">
                  <input 
                    type="text"
                    value={kmValue}
                    onChange={(e) => setKmValue(e.target.value)}
                    className="w-full bg-transparent text-xl font-bold font-mono text-slate-900 outline-none border-none tracking-wide"
                  />
                  <span className="text-xs font-bold font-mono text-slate-400 uppercase">KM</span>
                </div>
              </div>

              {/* OCR OKUMALARI SUB-SECTION */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <EyeOutlined />
                  <span>OCR Okumaları</span>
                </div>

                <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img 
                      src={photosToDisplay[0]?.url} 
                      alt="Thumbnail" 
                      className="w-10 h-10 rounded-lg object-cover border border-emerald-200 shrink-0" 
                    />
                    <div>
                      <div className="text-sm font-bold font-mono text-slate-900">{vehicleData?.km || '29.695'}</div>
                      <div className="text-[10px] text-slate-400 font-medium">km</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => {
                        const val = vehicleData?.km || '29695';
                        setKmValue(val);
                        handleSaveKm(val);
                      }}
                      className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer"
                    >
                      Kullan
                    </button>
                    <button 
                      onClick={() => setPreviewPhoto(photosToDisplay[0])}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center text-xs transition-colors cursor-pointer"
                    >
                      <EyeOutlined />
                    </button>
                  </div>
                </div>
              </div>

              {/* ONAYLA BUTTON */}
              <button 
                onClick={() => handleSaveKm(kmValue)}
                disabled={isSaving}
                className="relative overflow-hidden group w-full py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 disabled:from-emerald-400 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 transition-all duration-300 ease-out hover:shadow-xl hover:shadow-emerald-500/30 hover:scale-[1.01] flex items-center justify-center gap-2 text-sm cursor-pointer mt-2"
              >
                <CheckOutlined />
                <span>{isSaving ? 'Kaydediliyor...' : 'Kilometreyi Onayla'}</span>
              </button>

            </div>

          </div>
        </div>

      </div>

      {/* LIGHTBOX MODAL */}
      {previewPhoto && (
        <PhotoLightboxModal 
          photo={previewPhoto}
          photos={kmPhotos}
          onClose={() => setPreviewPhoto(null)}
          onSelectPhoto={(p) => setPreviewPhoto(p)}
        />
      )}

    </div>
  );
}
