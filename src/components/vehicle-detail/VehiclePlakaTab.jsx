import React, { useState } from 'react';
import { 
  CreditCardOutlined, 
  CheckOutlined, 
  CheckCircleOutlined, 
  EyeOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { Modal, message } from 'antd';
import PhotoLightboxModal from './PhotoLightboxModal';

export default function VehiclePlakaTab({ vehicleData, plakaPhotos, vehicle, onUpdateVehicle, setPreviewPhoto }) {
  const [selectedPlaka, setSelectedPlaka] = useState(vehicleData?.plakaInfo || vehicleData?.plaka || '');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [toastNotice, setToastNotice] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const showToast = (text, type = 'success') => {
    setToastNotice({ text, type });
    setTimeout(() => setToastNotice(null), 3500);
  };

  // Keep state updated when vehicleData changes
  React.useEffect(() => {
    const v = vehicle || vehicleData;
    if (v?.plakaInfo || v?.plaka) {
      setSelectedPlaka(v?.plakaInfo || v?.plaka);
    }
  }, [vehicleData, vehicle]);

  const photosToDisplay = plakaPhotos && plakaPhotos.length > 0 ? plakaPhotos : [];

  // Dynamic OCR Results from vehicleData
  const ocrResults = Array.isArray(vehicleData?.ocrPlates) && vehicleData.ocrPlates.length > 0 
    ? vehicleData.ocrPlates 
    : [
        { text: vehicleData?.plakaInfo || vehicleData?.plaka || '34 CVS 214', score: '%98' },
        { text: (vehicleData?.plakaInfo || vehicleData?.plaka || '34 CVS 214').replace('CVS', 'CS'), score: '%84' }
      ];

  const handleSavePlaka = async () => {
    setIsSaving(true);
    try {
      const v = vehicle || vehicleData;
      const dosyaNoText = v?.dosyaNo ? String(v.dosyaNo).replace(/^#/, '') : '';
      const payload = {
        dosyaNo: dosyaNoText,
        ihaleNo: `#${dosyaNoText}`,
        plaka: selectedPlaka,
        plakaInfo: selectedPlaka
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
        showToast('Plaka veritabanına başarıyla kaydedildi!');
      } else {
        showToast(data?.error || 'Kaydetme başarısız oldu.', 'error');
      }
    } catch (e) {
      console.error('Error saving plaka info:', e);
      showToast('Kaydetme sırasında bir hata oluştu.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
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
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl shadow-md shadow-blue-500/20 shrink-0">
            <CreditCardOutlined />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Plaka İşlemleri</h2>
            <p className="text-sm text-slate-500 font-normal mt-0.5">Araç plakası ve OCR okuma sonuçlarını buradan doğrulayabilirsiniz.</p>
          </div>
        </div>

        <button 
          onClick={handleSavePlaka}
          disabled={isSaving}
          className="relative overflow-hidden group px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 disabled:from-blue-400 disabled:to-blue-400 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all duration-300 ease-out hover:shadow-xl hover:shadow-blue-500/30 hover:scale-[1.02] flex items-center gap-2 text-sm cursor-pointer"
        >
          <CheckOutlined />
          <span>{isSaving ? 'Kaydediliyor...' : 'Plakayı Onayla'}</span>
        </button>
      </div>

      {/* TWO COLUMN CONTENT AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: PLAKA GÖRSELLERİ (7 COLS) */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <div className="w-1.5 h-4 bg-indigo-600 rounded-full"></div>
            <span>Plaka Görselleri</span>
          </h3>

          {photosToDisplay.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200/80 text-center space-y-2">
              <div className="text-base font-semibold text-slate-600">Bu araç için Plaka etiketli özel görsel bulunamadı.</div>
              <div className="text-sm text-slate-400 font-normal">Tüm fotoğrafları görmek için Fotoğraflar sekmesini inceleyebilirsiniz.</div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {photosToDisplay.map((photo, idx) => (
                <div 
                  key={photo.id || idx}
                  onClick={() => setLightboxPhoto(photo)}
                  className={`group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/90 shadow-2xs hover:shadow-lg transition-all duration-300 cursor-pointer aspect-[4/3] ${
                    idx === 4 ? 'col-span-1' : ''
                  }`}
                >
                  <img 
                    src={photo.url} 
                    alt="Plaka Görseli" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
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
          )}
        </div>

        {/* RIGHT COLUMN: PLAKA BİLGİLERİ (5 COLS) */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <div className="w-1.5 h-4 bg-indigo-600 rounded-full"></div>
            <span>Plaka Bilgileri</span>
          </h3>

          <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-2xs space-y-5">
            
            {/* PLAKA INPUT DISPLAY WITH TR BADGE */}
            <div className="space-y-1.5">
              <label className="text-sm font-normal text-slate-600 tracking-wide">Plaka</label>
              <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2.5 flex items-center gap-3 shadow-inner">
                <div className="w-9 h-10 rounded-lg bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center tracking-tighter shrink-0 shadow-sm">
                  TR
                </div>
                <input 
                  type="text"
                  value={selectedPlaka}
                  onChange={(e) => setSelectedPlaka(e.target.value)}
                  className="w-full bg-transparent text-xl font-bold font-mono tracking-widest text-slate-900 outline-none border-none uppercase"
                />
              </div>
            </div>

            {/* SİGORTA VERİSİ CARD */}
            <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Sigorta Verisi</div>
                <div className="text-lg font-semibold font-mono text-slate-900 mt-0.5">{vehicleData?.plaka || '07 AGR 865'}</div>
              </div>
              <button 
                onClick={() => {
                  setSelectedPlaka(vehicleData?.plaka || '07 AGR 865');
                  showToast('Sigorta verisi plaka olarak aktarıldı!');
                }}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all cursor-pointer shadow-sm"
              >
                Kullan
              </button>
            </div>

            {/* OCR OKUMA SONUÇLARI */}
            <div className="bg-amber-50/40 border border-amber-200/70 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                <CheckCircleOutlined className="text-amber-600" />
                <span>OCR Okuma Sonuçları</span>
              </div>

              <div className="space-y-2">
                {ocrResults.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1.5 border-b border-amber-100/60 last:border-none">
                    <span className="font-mono font-semibold text-sm text-slate-900 tracking-wider">{item.text}</span>
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-mono font-medium ${item.score === '%0' ? 'text-slate-400' : 'text-emerald-600'}`}>{item.score}</span>
                      <button 
                        onClick={() => {
                          setSelectedPlaka(item.text);
                          showToast(`OCR sonucu (${item.text}) plaka olarak seçildi!`);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-blue-600 hover:text-white text-blue-600 text-xs font-semibold border border-blue-200 transition-all cursor-pointer shadow-2xs"
                      >
                        Kullan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* LIGHTBOX MODAL */}
      {lightboxPhoto && (
        <PhotoLightboxModal 
          photo={lightboxPhoto}
          photos={photosToDisplay}
          onClose={() => setLightboxPhoto(null)}
          onSelectPhoto={(p) => setLightboxPhoto(p)}
        />
      )}

    </div>
  );
}
