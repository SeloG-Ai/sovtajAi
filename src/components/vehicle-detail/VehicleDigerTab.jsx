import React, { useState, useEffect } from 'react';
import { 
  SafetyCertificateOutlined, 
  ToolOutlined, 
  DollarOutlined, 
  FileTextOutlined, 
  SafetyOutlined, 
  CheckCircleOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  InfoCircleOutlined,
  UserOutlined,
  MailOutlined
} from '@ant-design/icons';
import { Select } from 'antd';

export default function VehicleDigerTab({ vehicleData, vehicle, onUpdateVehicle }) {
  const [activeSubTab, setActiveSubTab] = useState('servis');
  const [toastNotice, setToastNotice] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const activeVehicle = vehicle || vehicleData || {};

  // Form State for Servis Bilgileri
  const [servisTipi, setServisTipi] = useState(activeVehicle?.servisTipi || 'ANLAŞMASIZ SERVİS');
  const [servisAdi, setServisAdi] = useState(activeVehicle?.servisAdi || '');
  const [il, setIl] = useState(activeVehicle?.il || '');
  const [ilce, setIlce] = useState(activeVehicle?.ilce || '');
  const [adres, setAdres] = useState(activeVehicle?.adres || '');
  const [telefon1, setTelefon1] = useState(activeVehicle?.telefon1 || '+90');
  const [telefon2, setTelefon2] = useState(activeVehicle?.telefon2 || '');
  const [servisBilgisi, setServisBilgisi] = useState(activeVehicle?.servisBilgisi || '');
  const [servisNotu, setServisNotu] = useState(activeVehicle?.servisNotu || 'Çekme Belgeli');
  const [aracOzelNotu, setAracOzelNotu] = useState(activeVehicle?.aracOzelNotu || 'hedefekspertiz@gmail.com\nSERVİS BİLGİLERİ İSTENDİ');

  // Keep state updated when vehicle changes
  useEffect(() => {
    const v = vehicle || vehicleData || {};
    if (v) {
      if (v.servisTipi) setServisTipi(v.servisTipi);
      if (v.servisAdi) setServisAdi(v.servisAdi);
      if (v.il) setIl(v.il);
      if (v.ilce) setIlce(v.ilce);
      if (v.adres) setAdres(v.adres);
      if (v.telefon1) setTelefon1(v.telefon1);
      if (v.telefon2) setTelefon2(v.telefon2);
      if (v.servisBilgisi) setServisBilgisi(v.servisBilgisi);
      if (v.servisNotu) setServisNotu(v.servisNotu);
      if (v.aracOzelNotu) setAracOzelNotu(v.aracOzelNotu);
    }
  }, [vehicleData, vehicle]);

  const showToast = (text, type = 'success') => {
    setToastNotice({ text, type });
    setTimeout(() => setToastNotice(null), 3500);
  };

  const handleSaveServis = async () => {
    setIsSaving(true);
    try {
      const v = vehicle || vehicleData || {};
      const dosyaNoText = v?.dosyaNo ? String(v.dosyaNo).replace(/^#/, '') : '';
      
      const payload = {
        dosyaNo: dosyaNoText,
        ihaleNo: `#${dosyaNoText}`,
        servisTipi,
        servisAdi,
        il,
        ilce,
        adres,
        telefon1,
        telefon2,
        servisBilgisi,
        servisNotu,
        aracOzelNotu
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
            ...v,
            ...payload
          });
        }
        showToast('Servis bilgileri başarıyla veritabanına kaydedildi!');
      } else {
        showToast(data?.error || 'Kaydetme başarısız oldu.', 'error');
      }
    } catch (e) {
      console.error('Error saving servis info:', e);
      showToast('Kaydetme sırasında bir hata oluştu.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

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

      {/* TOP HEADER CARD: DİĞER BİLGİLER */}
      <div className="bg-blue-50/60 p-5 rounded-xl border border-blue-100/90 shadow-2xs flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-blue-100/90 text-blue-600 flex items-center justify-center text-2xl shadow-sm shrink-0">
          <SafetyCertificateOutlined />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Diğer Bilgiler</h2>
          <p className="text-sm text-slate-500 font-normal mt-0.5">Servis, maliyet, ihale ve sigorta detayları</p>
        </div>
      </div>

      {/* SUB-TABS NAVIGATION BAR */}
      <div className="bg-white p-2 rounded-lg border border-slate-200/80 shadow-2xs flex items-center gap-2 overflow-x-auto scrollbar-hide">
        <button 
          onClick={() => setActiveSubTab('servis')}
          className={`px-4 py-2.5 rounded-md text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'servis' 
              ? 'bg-blue-50 text-blue-600 border border-blue-200/80 shadow-2xs' 
              : 'text-slate-600 hover:bg-slate-50 border border-transparent'
          }`}
        >
          <ToolOutlined className={activeSubTab === 'servis' ? 'text-blue-600' : 'text-slate-400'} />
          <span>Servis Bilgileri</span>
        </button>

        <button 
          onClick={() => setActiveSubTab('maliyetler')}
          className={`px-4 py-2.5 rounded-md text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'maliyetler' 
              ? 'bg-blue-50 text-blue-600 border border-blue-200/80 shadow-2xs' 
              : 'text-slate-600 hover:bg-slate-50 border border-transparent'
          }`}
        >
          <DollarOutlined className={activeSubTab === 'maliyetler' ? 'text-blue-600' : 'text-slate-400'} />
          <span>Maliyetler</span>
        </button>

        <button 
          onClick={() => setActiveSubTab('ihale')}
          className={`px-4 py-2.5 rounded-md text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'ihale' 
              ? 'bg-blue-50 text-blue-600 border border-blue-200/80 shadow-2xs' 
              : 'text-slate-600 hover:bg-slate-50 border border-transparent'
          }`}
        >
          <FileTextOutlined className={activeSubTab === 'ihale' ? 'text-blue-600' : 'text-slate-400'} />
          <span>İhale Bilgileri</span>
        </button>

        <button 
          onClick={() => setActiveSubTab('sigorta')}
          className={`px-4 py-2.5 rounded-md text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'sigorta' 
              ? 'bg-blue-50 text-blue-600 border border-blue-200/80 shadow-2xs' 
              : 'text-slate-600 hover:bg-slate-50 border border-transparent'
          }`}
        >
          <SafetyOutlined className={activeSubTab === 'sigorta' ? 'text-blue-600' : 'text-slate-400'} />
          <span>Sigorta Verileri</span>
        </button>
      </div>

      {/* ================= TAB 1: SERVİS BİLGİLERİ ================= */}
      {activeSubTab === 'servis' && (
        <div className="space-y-6">
          
          {/* BANNER HEADER */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xl shadow-md shadow-blue-500/20 shrink-0">
                <ToolOutlined />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900 tracking-tight">Servis Bilgileri</h3>
                <p className="text-sm text-slate-500 font-normal mt-0.5">Servis ve iletişim detayları</p>
              </div>
            </div>

            <button 
              onClick={handleSaveServis}
              disabled={isSaving}
              className="relative overflow-hidden group px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 disabled:from-blue-400 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all duration-300 ease-out hover:shadow-xl hover:shadow-blue-500/30 hover:scale-[1.02] flex items-center gap-2 text-sm cursor-pointer"
            >
              <CheckCircleOutlined />
              <span>{isSaving ? 'Kaydediliyor...' : 'Servis Bilgilerini Onayla'}</span>
            </button>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-2xs space-y-6">
            
            {/* SECTION 1: SERVİS TANIMI */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">SERVİS TANIMI</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <ToolOutlined className="text-slate-400" />
                    <span>Servis Tipi</span>
                  </label>
                  <Select 
                    value={servisTipi}
                    onChange={(val) => setServisTipi(val)}
                    className="w-full h-11"
                    options={[
                      { label: 'ANLAŞMASIZ SERVİS', value: 'ANLAŞMASIZ SERVİS' },
                      { label: 'ANLAŞMALI SERVİS', value: 'ANLAŞMALI SERVİS' },
                      { label: 'YETKİLİ SERVİS', value: 'YETKİLİ SERVİS' },
                      { label: 'ÖZEL SERVİS', value: 'ÖZEL SERVİS' }
                    ]}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <ToolOutlined className="text-slate-400" />
                    <span>Servis Adı</span>
                  </label>
                  <input 
                    type="text"
                    placeholder="Servis adı..."
                    value={servisAdi}
                    onChange={(e) => setServisAdi(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-white text-sm font-normal text-slate-800 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: KONUM BİLGİLERİ */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">KONUM BİLGİLERİ</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <EnvironmentOutlined className="text-slate-400" />
                    <span>İl</span>
                  </label>
                  <Select 
                    value={il || undefined}
                    onChange={(val) => setIl(val)}
                    placeholder="İl seçin..."
                    className="w-full h-11"
                    options={[
                      { label: 'İstanbul', value: 'İstanbul' },
                      { label: 'Ankara', value: 'Ankara' },
                      { label: 'İzmir', value: 'İzmir' },
                      { label: 'Bursa', value: 'Bursa' },
                      { label: 'Antalya', value: 'Antalya' },
                      { label: 'Kocaeli', value: 'Kocaeli' }
                    ]}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <EnvironmentOutlined className="text-slate-400" />
                    <span>İlçe</span>
                  </label>
                  <Select 
                    value={ilce || undefined}
                    onChange={(val) => setIlce(val)}
                    placeholder="İlçe seçin..."
                    className="w-full h-11"
                    options={[
                      { label: 'Kadıköy', value: 'Kadıköy' },
                      { label: 'Ümraniye', value: 'Ümraniye' },
                      { label: 'Çankaya', value: 'Çankaya' },
                      { label: 'Nilüfer', value: 'Nilüfer' },
                      { label: 'Muratpaşa', value: 'Muratpaşa' }
                    ]}
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                  <EnvironmentOutlined className="text-slate-400" />
                  <span>Adres</span>
                </label>
                <textarea 
                  rows={2}
                  placeholder="Adres yazın..."
                  value={adres}
                  onChange={(e) => setAdres(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-200 bg-white text-sm font-normal text-slate-800 outline-none focus:border-blue-500 transition-colors resize-none"
                />
              </div>
            </div>

            {/* SECTION 3: İLETİŞİM BİLGİLERİ */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 bg-purple-500 rounded-full"></div>
                <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">İLETİŞİM BİLGİLERİ</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <PhoneOutlined className="text-slate-400" />
                    <span>Telefon 1</span>
                  </label>
                  <input 
                    type="text"
                    value={telefon1}
                    onChange={(e) => setTelefon1(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-white text-sm font-normal text-slate-800 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <PhoneOutlined className="text-slate-400" />
                    <span>Telefon 2</span>
                  </label>
                  <input 
                    type="text"
                    placeholder="+90 555 555 55 55"
                    value={telefon2}
                    onChange={(e) => setTelefon2(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-white text-sm font-normal text-slate-800 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 4: EK BİLGİLER */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 bg-amber-500 rounded-full"></div>
                <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">EK BİLGİLER</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <FileTextOutlined className="text-slate-400" />
                    <span>Servis Bilgisi</span>
                  </label>
                  <textarea 
                    rows={3}
                    placeholder="Servis hakkında ek bilgi..."
                    value={servisBilgisi}
                    onChange={(e) => setServisBilgisi(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-200 bg-white text-sm font-normal text-slate-800 outline-none focus:border-blue-500 transition-colors resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <FileTextOutlined className="text-slate-400" />
                    <span>Servis Notu</span>
                  </label>
                  <textarea 
                    rows={3}
                    value={servisNotu}
                    onChange={(e) => setServisNotu(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-200 bg-white text-sm font-normal text-slate-800 outline-none focus:border-blue-500 transition-colors resize-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                  <FileTextOutlined className="text-slate-400" />
                  <span>Araç Özel Notu <span className="text-xs text-slate-400 font-normal">(Ruhsat alanı ile senkronize)</span></span>
                </label>
                <textarea 
                  rows={3}
                  value={aracOzelNotu}
                  onChange={(e) => setAracOzelNotu(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-200 bg-white text-sm font-normal text-slate-800 outline-none focus:border-blue-500 transition-colors resize-none"
                />
              </div>
            </div>

            {/* SECTION 5: EKSPER BİLGİLERİ */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 bg-cyan-500 rounded-full"></div>
                <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">EKSPER BİLGİLERİ</h4>
                <span className="px-2 py-0.5 rounded-md text-xs font-normal bg-slate-100 text-slate-500">Salt okunur</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <UserOutlined className="text-slate-400" />
                    <span>Eksper Adı</span>
                  </label>
                  <input 
                    type="text"
                    readOnly
                    value={activeVehicle?.eksper || '-'}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-slate-50 text-sm font-normal text-slate-500 outline-none cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <MailOutlined className="text-slate-400" />
                    <span>E-posta</span>
                  </label>
                  <input 
                    type="text"
                    readOnly
                    value={activeVehicle?.eksperEposta || '-'}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-slate-50 text-sm font-normal text-slate-500 outline-none cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <PhoneOutlined className="text-slate-400" />
                    <span>Telefon 1</span>
                  </label>
                  <input 
                    type="text"
                    readOnly
                    value={activeVehicle?.eksperTel1 || '-'}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-slate-50 text-sm font-normal text-slate-500 outline-none cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-normal text-slate-600 flex items-center gap-1.5">
                    <PhoneOutlined className="text-slate-400" />
                    <span>Telefon 2</span>
                  </label>
                  <input 
                    type="text"
                    readOnly
                    value={activeVehicle?.eksperTel2 || '-'}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-slate-50 text-sm font-normal text-slate-500 outline-none cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ================= TAB 2: MALİYETLER ================= */}
      {activeSubTab === 'maliyetler' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-2xs space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-4 bg-emerald-600 rounded-full"></div>
            <h3 className="text-lg font-semibold text-slate-900">Maliyet Özeti</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 space-y-1">
              <div className="text-xs font-semibold text-blue-600 uppercase">Tahmini Tamir Tutarı</div>
              <div className="text-xl font-bold font-mono text-slate-900">₺ 45.000</div>
            </div>
            <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 space-y-1">
              <div className="text-xs font-semibold text-emerald-600 uppercase">Tahmini Sovtaj Değeri</div>
              <div className="text-xl font-bold font-mono text-slate-900">₺ 120.000</div>
            </div>
            <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100 space-y-1">
              <div className="text-xs font-semibold text-purple-600 uppercase">Piyasa Rayiç Değeri</div>
              <div className="text-xl font-bold font-mono text-slate-900">₺ 210.000</div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: İHALE BİLGİLERİ ================= */}
      {activeSubTab === 'ihale' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-2xs space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-4 bg-emerald-600 rounded-full"></div>
            <h3 className="text-lg font-semibold text-slate-900">İhale Detayları</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-slate-400 uppercase">İhale Numarası</div>
              <div className="text-sm font-semibold font-mono text-slate-800">{activeVehicle?.ihaleNo || activeVehicle?.dosyaNo || '#2026111024092-0'}</div>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-semibold text-slate-400 uppercase">İhale Başlangıç Tarihi</div>
              <div className="text-sm font-semibold text-slate-800">27.07.2026 14:00</div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: SİGORTA VERİLERİ ================= */}
      {activeSubTab === 'sigorta' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-2xs space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-4 bg-emerald-600 rounded-full"></div>
            <h3 className="text-lg font-semibold text-slate-900">Sigorta Poliçe Bilgileri</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-slate-400 uppercase">Sigorta Şirketi</div>
              <div className="text-sm font-semibold text-slate-800">{activeVehicle?.policeInfo || activeVehicle?.sigorta || 'Anadolu Sigorta'}</div>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-semibold text-slate-400 uppercase">Poliçe Türü</div>
              <div className="text-sm font-semibold text-slate-800">Kasko / Trafik Karma Poliçe</div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
