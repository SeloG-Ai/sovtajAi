import React, { useState, useMemo } from 'react';
import { 
  CheckOutlined, 
  UploadOutlined, 
  RotateLeftOutlined, 
  RotateRightOutlined, 
  ZoomInOutlined, 
  ZoomOutOutlined, 
  FullscreenOutlined, 
  EditOutlined, 
  ExportOutlined, 
  ThunderboltOutlined, 
  LinkOutlined, 
  SettingOutlined, 
  FileTextOutlined, 
  CarOutlined, 
  UserOutlined, 
  FolderOutlined, 
  CalendarOutlined, 
  DownOutlined,
  UpOutlined,
  InfoCircleOutlined,
  IdcardOutlined
} from '@ant-design/icons';
import { Select, message } from 'antd';
import vehicleBrandsData from '../../data/vehicleBrands.json';
import vehicleTypesData from '../../data/vehicleTypes.json';

const FUEL_OPTIONS = [
  { value: 'Benzin', label: 'Benzin' },
  { value: 'Dizel', label: 'Dizel' },
  { value: 'Elektrik', label: 'Elektrik' },
  { value: 'Benzin-LPG', label: 'Benzin-LPG' },
  { value: 'Hibrit', label: 'Hibrit' }
];

export default function VehicleRuhsatTab({ vehicleData, ruhsatPhotos, vehicle, onUpdateVehicle }) {
  const [activeFormTab, setActiveFormTab] = useState('bilgiler');
  const [zoomLevel, setZoomLevel] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [selectedRuhsatIdx, setSelectedRuhsatIdx] = useState(0);
  const [isVeriOnerileriOpen, setIsVeriOnerileriOpen] = useState(true);

  // Dynamic Title Parsing
  const rawTitle = vehicleData?.title || vehicleData?.markaModel || '2022 MOTORSİKLET CFMOTO 250 NK';
  const cleanTitle = rawTitle.replace(/Plaka/gi, '').replace(/İşlemleri/gi, '').replace(/İşlem/gi, '').trim();
  const titleWords = cleanTitle.split(/\s+/);

  const hasYearPrefix = /^\d{4}$/.test(titleWords[0]);
  const markaName = hasYearPrefix ? (titleWords[1] || 'MOTORSIKLET') : (titleWords[0] || 'MOTORSIKLET');
  const modelName = hasYearPrefix ? (titleWords.slice(2).join(' ') || 'CFMOTO 250 NK') : (titleWords.slice(1).join(' ') || 'CFMOTO 250 NK');
  const modelYear = hasYearPrefix ? titleWords[0] : (vehicleData?.modelYili || '2022');
  const plakaText = vehicleData?.plakaInfo || vehicleData?.plaka || '16 BUD 920';
  const sasiText = vehicleData?.sasiNo || 'LCEPDNL58N7003931';
  const dosyaNoText = vehicleData?.dosyaNo ? (String(vehicleData.dosyaNo).replace(/^#/, '')) : '2026101074904-2';

  const [selectedVehicleType, setSelectedVehicleType] = useState(vehicleData?.vehicleType || undefined);
  const [selectedBrand, setSelectedBrand] = useState(markaName);
  const [selectedModel, setSelectedModel] = useState(modelName);
  const [selectedBelgeInfo, setSelectedBelgeInfo] = useState(vehicleData?.belgeInfo || vehicleData?.ruhsatTuru || 'Çekme Belgeli');
  const [selectedFuel, setSelectedFuel] = useState(vehicleData?.yakit || 'Benzin');
  const [selectedYear, setSelectedYear] = useState(modelYear);
  const [selectedSasi, setSelectedSasi] = useState(sasiText);
  const [selectedManager, setSelectedManager] = useState('Billur Çakar');
  const [toastNotice, setToastNotice] = useState(null);
  const [notes, setNotes] = useState(vehicleData?.notes || '');
  const [isSaving, setIsSaving] = useState(false);

  const showToast = (text, type = 'success') => {
    setToastNotice({ text, type });
    setTimeout(() => setToastNotice(null), 3500);
  };

  React.useEffect(() => {
    const v = vehicle || vehicleData;
    if (v) {
      if (v.vehicleType) setSelectedVehicleType(v.vehicleType);
      if (v.yakit) setSelectedFuel(v.yakit);
      if (v.ruhsatTuru || v.belgeInfo) setSelectedBelgeInfo(v.ruhsatTuru || v.belgeInfo);
      if (v.sasiNo) setSelectedSasi(v.sasiNo);
      if (v.notes) setNotes(v.notes);
    }
  }, [vehicleData, vehicle]);

  // Deduplicate Ruhsat photos by URL
  const ruhsatPhotosList = useMemo(() => {
    if (!ruhsatPhotos || !Array.isArray(ruhsatPhotos) || ruhsatPhotos.length === 0) return [];
    const seen = new Set();
    return ruhsatPhotos.filter(p => {
      const urlKey = String(p.url || p.src || '').split('?')[0];
      if (!urlKey || seen.has(urlKey)) return false;
      seen.add(urlKey);
      return true;
    });
  }, [ruhsatPhotos]);

  const currentRuhsatPhoto = ruhsatPhotosList.length > 0 
    ? ruhsatPhotosList[Math.min(selectedRuhsatIdx, ruhsatPhotosList.length - 1)]
    : null;

  const currentRuhsatUrl = currentRuhsatPhoto ? currentRuhsatPhoto.url : '';

  const handleSaveRuhsat = async (runTramer = false) => {
    setIsSaving(true);
    try {
      const dosyaNoClean = String(dosyaNoText).replace(/^#/, '');
      const updatedModel = `${selectedYear} ${selectedBrand || markaName} ${selectedModel}`.trim();
      
      const payload = {
        dosyaNo: dosyaNoClean,
        ihaleNo: `#${dosyaNoClean}`,
        markaModel: updatedModel,
        title: updatedModel,
        yakit: selectedFuel,
        vehicleType: selectedVehicleType,
        ruhsatTuru: selectedBelgeInfo,
        belgeInfo: selectedBelgeInfo,
        sasiNo: selectedSasi,
        notes: notes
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
        showToast('Ruhsat bilgileri veritabanına başarıyla kaydedildi!');
      } else {
        showToast(data?.error || 'Kaydetme başarısız oldu.', 'error');
      }
    } catch (e) {
      console.error('Error saving ruhsat info:', e);
      showToast('Kaydetme sırasında bir hata oluştu.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 select-none">
      
      {/* Toast Overlay */}
      {toastNotice && (
        <div 
          style={{
            position: 'fixed',
            top: '30px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 999999,
            padding: '24px 48px',
            fontSize: '22px',
            fontWeight: '800',
            backgroundColor: '#ffffff',
            color: '#0f172a',
            border: '3px solid #10b981',
            borderRadius: '24px',
            boxShadow: '0 25px 60px -10px rgba(0,0,0,0.35)',
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
            minWidth: '450px',
            justifyContent: 'center'
          }}
        >
          <div 
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#10b981',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '22px',
              fontWeight: 'bold',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(16,185,129,0.3)'
            }}
          >
            ✓
          </div>
          <span>{toastNotice.text}</span>
        </div>
      )}

      {/* TWO COLUMN MAIN CONTENT AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ================= LEFT COLUMN: RUHSAT GÖRSELİ & VERİ ÖNERİLERİ (6 COLS) ================= */}
        <div className="lg:col-span-6 space-y-5">
          
          {/* CARD 1: RUHSAT GÖRSELİ */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200">
                <div className="w-1.5 h-4 bg-indigo-600 rounded-full"></div>
                <span>Ruhsat Görseli</span>
              </h3>
            </div>

            {/* VIEWER CANVAS */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-square min-h-[380px] flex items-center justify-center border border-slate-200/90 shadow-inner group">
              {currentRuhsatUrl ? (
                <div 
                  className="w-full h-full flex items-center justify-center transition-transform duration-300 p-4"
                  style={{ 
                    transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)` 
                  }}
                >
                  <img 
                    src={currentRuhsatUrl} 
                    alt="Ruhsat Görseli" 
                    className="max-h-[360px] max-w-full h-full object-contain rounded-lg shadow-md"
                  />
                </div>
              ) : (
                <div className="text-center p-8 space-y-3">
                  <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-300 mx-auto flex items-center justify-center text-3xl">
                    <FileTextOutlined />
                  </div>
                  <div className="text-xs font-semibold text-slate-400">Ruhsat fotoğrafı tespit edilemedi.</div>
                  <button 
                    onClick={() => message.info('Manuel yükleme penceresi açılıyor...')}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md shadow-blue-500/20 transition-all cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Manuel Yükle</span>
                  </button>
                </div>
              )}

              {/* BOTTOM FLOATING TOOLBAR */}
              {currentRuhsatUrl && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-2xl bg-black/80 backdrop-blur-md border border-white/20 text-white text-base flex items-center gap-3 z-20 shadow-xl">
                  <button onClick={() => setRotation(prev => prev - 90)} className="hover:text-emerald-400 transition-colors text-lg p-1 cursor-pointer" title="Sola Döndür"><RotateLeftOutlined /></button>
                  <button onClick={() => setZoomLevel(prev => Math.max(50, prev - 25))} className="hover:text-emerald-400 transition-colors text-lg p-1 cursor-pointer" title="Uzaklaştır"><ZoomOutOutlined /></button>
                  <span className="font-mono text-xs font-bold px-1.5 min-w-[45px] text-center">{zoomLevel}%</span>
                  <button onClick={() => setZoomLevel(prev => Math.min(300, prev + 25))} className="hover:text-emerald-400 transition-colors text-lg p-1 cursor-pointer" title="Yakınlaştır"><ZoomInOutlined /></button>
                  <button onClick={() => setRotation(prev => prev + 90)} className="hover:text-emerald-400 transition-colors text-lg p-1 cursor-pointer" title="Sağa Döndür"><RotateRightOutlined /></button>
                </div>
              )}
            </div>

          </div>

          {/* CARD 2: VERİ ÖNERİLERİ COMPARISON MATRIX */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                    <span>Veri Önerileri</span>
                  </h4>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">
                    <span className="text-purple-600 font-bold">6</span> alan · <span className="font-semibold text-blue-600 dark:text-blue-400 ml-1">9</span> öneri
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsVeriOnerileriOpen(!isVeriOnerileriOpen)}
                className="w-7 h-7 rounded-lg bg-slate-50 text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center text-xs transition-colors cursor-pointer"
              >
                {isVeriOnerileriOpen ? <UpOutlined /> : <DownOutlined />}
              </button>
            </div>

            {/* COMPARISON MATRIX TABLE */}
            {isVeriOnerileriOpen && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                      <th className="py-2.5 px-2">Alan</th>
                      <th className="py-2.5 px-2 text-purple-600">AI/OCR</th>
                      <th className="py-2.5 px-2 text-blue-600">Sigorta</th>
                      <th className="py-2.5 px-2 text-amber-600">Flash</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs font-semibold divide-y divide-slate-50">
                    <tr>
                      <td className="py-2.5 px-2 text-slate-600 font-medium text-xs">Araç Tipi</td>
                      <td className="py-2.5 px-2 text-slate-300">—</td>
                      <td className="py-2.5 px-2 text-slate-300">—</td>
                      <td className="py-2.5 px-2">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-bold text-xs border border-amber-200 inline-flex items-center gap-1">
                          Motorsiklet <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-2 text-slate-600 font-medium text-xs">Marka</td>
                      <td className="py-2.5 px-2 text-slate-300">—</td>
                      <td className="py-2.5 px-2">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 font-bold text-xs border border-blue-200">
                          MOTORSIKLET
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-slate-300">—</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-2 text-slate-600 font-medium text-xs">Model</td>
                      <td className="py-2.5 px-2 text-slate-300">—</td>
                      <td className="py-2.5 px-2">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 font-bold text-xs border border-blue-200">
                          CFMOTO 25...
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-bold text-xs border border-amber-200 inline-flex items-center gap-1">
                          CFMOTO ... <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-2 text-slate-600 font-medium text-xs">Şasi No</td>
                      <td className="py-2.5 px-2 text-slate-300">—</td>
                      <td className="py-2.5 px-2">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 font-mono font-bold text-xs border border-blue-200">
                          LCEPDNL58...
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-mono font-bold text-xs border border-amber-200 inline-flex items-center gap-1">
                          LCEPDNL... <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-2 text-slate-600 font-medium text-xs">Yakıt</td>
                      <td className="py-2.5 px-2 text-slate-300">—</td>
                      <td className="py-2.5 px-2 text-slate-300">—</td>
                      <td className="py-2.5 px-2">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-bold text-xs border border-amber-200 inline-flex items-center gap-1">
                          Benzin <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-2 text-slate-600 font-medium text-xs">Model Yılı</td>
                      <td className="py-2.5 px-2 text-slate-300">—</td>
                      <td className="py-2.5 px-2">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 font-bold text-xs border border-blue-200">
                          2022
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-bold text-xs border border-amber-200 inline-flex items-center gap-1">
                          2022 <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

          </div>

        </div>

        {/* ================= RIGHT COLUMN: RUHSAT BİLGİLERİ & FORM (6 COLS) ================= */}
        <div className="lg:col-span-6 space-y-5">
          
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <div className="w-1.5 h-4 bg-indigo-600 rounded-full"></div>
              <span>Ruhsat Bilgileri</span>
            </h3>
          </div>

          {/* MAIN FORM CARD */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
            
            {/* FORM INPUT GRID */}
            <div className="space-y-4">
              
              {/* ROW 1 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3 pl-1 text-slate-400 text-sm">
                    <CarOutlined />
                  </div>
                  <Select
                    showSearch
                    placeholder="Araç tipi seçin"
                    optionFilterProp="children"
                    value={selectedVehicleType}
                    onChange={(val) => setSelectedVehicleType(val)}
                    filterOption={(input, option) =>
                      (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    className="w-full text-sm font-normal"
                    variant="borderless"
                    options={vehicleTypesData.map(t => ({
                      value: t.name,
                      label: t.name
                    }))}
                  />
                </div>

                <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <IdcardOutlined className="text-slate-400 text-sm" />
                    <input
                      type="text"
                      value={selectedBelgeInfo}
                      onChange={(e) => setSelectedBelgeInfo(e.target.value)}
                      className="w-full bg-transparent text-sm font-normal text-slate-900 outline-none"
                    />
                  </div>
                  <button onClick={() => setSelectedBelgeInfo('')} className="text-slate-400 hover:text-slate-600 text-sm font-normal px-1 cursor-pointer">×</button>
                </div>
              </div>

              {/* ROW 2 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3 pl-1 text-slate-400 text-sm">
                    <FileTextOutlined />
                  </div>
                  <Select
                    showSearch
                    placeholder="Marka seçin"
                    optionFilterProp="children"
                    value={selectedBrand}
                    onChange={(val) => setSelectedBrand(val)}
                    filterOption={(input, option) =>
                      (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    className="w-full text-sm font-normal uppercase"
                    variant="borderless"
                    options={vehicleBrandsData.map(b => ({
                      value: b.title,
                      label: b.title
                    }))}
                  />
                </div>

                <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <CarOutlined className="text-slate-400 text-sm" />
                    <input
                      type="text"
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="w-full bg-transparent text-sm font-normal text-slate-900 outline-none"
                    />
                  </div>
                  <button onClick={() => setSelectedModel('')} className="text-slate-400 hover:text-slate-600 text-sm font-normal px-1 cursor-pointer">×</button>
                </div>
              </div>

              {/* ROW 3 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <span className="text-sm font-normal text-slate-400">#</span>
                    <input
                      type="text"
                      value={selectedSasi}
                      onChange={(e) => setSelectedSasi(e.target.value)}
                      className="w-full bg-transparent text-sm font-normal font-mono text-slate-900 outline-none uppercase"
                    />
                  </div>
                </div>

                <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3 pl-1 text-slate-400 text-sm">
                    <FileTextOutlined />
                  </div>
                  <Select
                    placeholder="Yakıt Türü Seçin"
                    value={selectedFuel}
                    onChange={(val) => setSelectedFuel(val)}
                    className="w-full text-sm font-normal"
                    variant="borderless"
                    options={FUEL_OPTIONS}
                  />
                </div>
              </div>

              {/* ROW 4 */}
              <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-3 flex items-center gap-3">
                <CalendarOutlined className="text-slate-400 text-sm" />
                <input
                  type="text"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full bg-transparent text-sm font-normal text-slate-900 font-mono outline-none"
                />
              </div>

              {/* EK BİLGİLER DIVIDER SECTION */}
              <div className="pt-3 space-y-3">
                <div className="relative flex items-center justify-center">
                  <div className="border-t border-slate-200 w-full"></div>
                  <span className="bg-white px-3 text-[10px] font-extrabold text-slate-400 tracking-widest uppercase absolute">
                    EK BİLGİLER
                  </span>
                </div>

                <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-3.5 flex items-start gap-3">
                  <FileTextOutlined className="text-slate-400 text-sm mt-0.5" />
                  <textarea 
                    rows={2} 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Araç hakkında özel notlar..." 
                    className="w-full bg-transparent text-sm font-normal text-slate-800 placeholder-slate-400 outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <UserOutlined className="text-slate-400 text-sm" />
                      <input
                        type="text"
                        value={selectedManager}
                        onChange={(e) => setSelectedManager(e.target.value)}
                        className="w-full bg-transparent text-sm font-normal text-slate-900 outline-none"
                      />
                    </div>
                    <button onClick={() => setSelectedManager('')} className="text-slate-400 hover:text-slate-600 text-sm font-normal px-1 cursor-pointer">×</button>
                  </div>

                  <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-3 flex items-center gap-3">
                    <FolderOutlined className="text-slate-400 text-sm" />
                    <span className="text-sm font-normal font-mono text-slate-900">{dosyaNoText}</span>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS FOOTER */}
              <div className="pt-4 flex items-center justify-end">
                <button 
                  onClick={() => handleSaveRuhsat(false)}
                  disabled={isSaving}
                  className="relative overflow-hidden group px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 disabled:from-blue-400 disabled:to-blue-400 disabled:cursor-not-allowed text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all duration-300 ease-out hover:shadow-xl hover:shadow-blue-500/30 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] active:translate-y-0 flex items-center justify-center gap-2 text-sm cursor-pointer"
                >
                  <CheckOutlined />
                  <span>{isSaving ? 'Kaydediliyor...' : 'Kaydet'}</span>
                </button>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
