import React, { useState } from 'react';
import { 
  CloudDownloadOutlined, 
  ThunderboltOutlined, 
  CheckCircleFilled, 
  SyncOutlined,
  CalendarOutlined,
  SearchOutlined,
  DatabaseOutlined,
  CheckOutlined,
  RiseOutlined,
  InboxOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { Input, Table, Button } from 'antd';

// Mock insurance company file transfer metrics data
const fileTransferData = [
  { key: '1', name: 'Anadolu Sigorta', logo: '/anadolu.jpg', total: 14280, today: 142, aiProcessed: 14195, rate: '%99.4', status: 'Bağlı', lastUpdate: '1 dakika önce' },
  { key: '2', name: 'Doğa Sigorta', logo: '/doga.jpg', total: 9840, today: 98, aiProcessed: 9780, rate: '%99.3', status: 'Bağlı', lastUpdate: '2 dakika önce' },
  { key: '3', name: 'Unico Sigorta', logo: '/unico.jpg', total: 6520, today: 64, aiProcessed: 6490, rate: '%99.5', status: 'Bağlı', lastUpdate: '3 dakika önce' },
  { key: '4', name: 'Hepiyi Sigorta', logo: '/hepiyi.jpg', total: 7190, today: 76, aiProcessed: 7140, rate: '%99.3', status: 'Bağlı', lastUpdate: '1 dakika önce' },
  { key: '5', name: 'Ankara Sigorta', logo: '/ankara.jpg', total: 5430, today: 52, aiProcessed: 5390, rate: '%99.2', status: 'Bağlı', lastUpdate: '4 dakika önce' },
  { key: '6', name: 'Türkiye Sigorta', logo: '/turkiye.jpg', total: 11350, today: 115, aiProcessed: 11280, rate: '%99.3', status: 'Bağlı', lastUpdate: '2 dakika önce' },
  { key: '7', name: 'Sompo Sigorta', logo: '/sompo.jpg', total: 4210, today: 44, aiProcessed: 4180, rate: '%99.2', status: 'Bağlı', lastUpdate: '5 dakika önce' },
  { key: '8', name: 'AXA Sigorta', logo: '/axa.jpg', total: 8960, today: 89, aiProcessed: 8910, rate: '%99.4', status: 'Bağlı', lastUpdate: '1 dakika önce' },
];

export default function FileTransferDashboard() {
  const [searchText, setSearchText] = useState('');
  const [liveImports, setLiveImports] = useState([]);

  // Poll /api/import-vehicle for live imported vehicles from pertborsasi.com
  React.useEffect(() => {
    const fetchLiveImports = async () => {
      try {
        const res = await fetch('/api/import-vehicle');
        const data = await res.json();
        if (data && data.success && Array.isArray(data.vehicles)) {
          setLiveImports(data.vehicles);
        }
      } catch (err) {}
    };

    fetchLiveImports();
    const interval = setInterval(fetchLiveImports, 1500);
    return () => clearInterval(interval);
  }, []);

  // Calculate totals
  const totalTransferred = fileTransferData.reduce((acc, curr) => acc + curr.total, 0) + liveImports.length;
  const totalToday = fileTransferData.reduce((acc, curr) => acc + curr.today, 0) + liveImports.length;
  const totalAiProcessed = fileTransferData.reduce((acc, curr) => acc + curr.aiProcessed, 0) + liveImports.length;

  const filteredData = fileTransferData.filter(item => 
    item.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: 'SİGORTA ŞİRKETİ',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shadow-2xs shrink-0 overflow-hidden">
            <img 
              src={record.logo} 
              alt={record.name} 
              className="w-full h-full object-contain rounded-lg"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
          <div>
            <div className="font-extrabold text-slate-900 text-sm tracking-tight">{text}</div>
            <div className="text-xs text-slate-400 font-medium">Son Güncelleme: {record.lastUpdate}</div>
          </div>
        </div>
      )
    },
    {
      title: 'BUGÜNE KADAR AKTARILAN DOSYA',
      dataIndex: 'total',
      key: 'total',
      align: 'right',
      sorter: (a, b) => a.total - b.total,
      render: (val) => (
        <span className="font-extrabold text-slate-900 text-sm font-mono tracking-tight">
          {val.toLocaleString('tr-TR')}
        </span>
      )
    },
    {
      title: 'BUGÜN AKTARILAN DOSYA',
      dataIndex: 'today',
      key: 'today',
      align: 'right',
      sorter: (a, b) => a.today - b.today,
      render: (val) => (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-mono">
          <RiseOutlined /> +{val.toLocaleString('tr-TR')}
        </span>
      )
    },
    {
      title: 'SOVTAJ AI İLE İŞLENEN DOSYA',
      dataIndex: 'aiProcessed',
      key: 'aiProcessed',
      align: 'right',
      sorter: (a, b) => a.aiProcessed - b.aiProcessed,
      render: (val, record) => (
        <div className="flex flex-col items-end">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-50 text-[#e05a00] border border-orange-200 font-mono">
            <ThunderboltOutlined /> {val.toLocaleString('tr-TR')}
          </span>
          <span className="text-[11px] font-semibold text-slate-400 mt-0.5">
            Başarı Oranı: {record.rate}
          </span>
        </div>
      )
    },
    {
      title: 'ENTEGRASYON DURUMU',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      render: (text) => (
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>{text}</span>
        </span>
      )
    }
  ];

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <CloudDownloadOutlined className="text-[#e05a00]" />
            <span>Sigorta Şirketleri Dosya Aktarım Raporu</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Anlaşmalı sigorta şirketlerinden çekilen dosya adetleri ve Sovtaj.AI yapay zeka işleme istatistikleri.
          </p>
        </div>

        {/* Quick Search */}
        <div className="w-full md:w-72">
          <Input 
            prefix={<SearchOutlined className="text-slate-400" />}
            placeholder="Sigorta şirketi ara..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="rounded-xl"
            allowClear
          />
        </div>
      </div>

      {/* KPI Cards Grid (3 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* KPI 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Bugüne Kadar Aktarılan</span>
            <DatabaseOutlined className="text-blue-500 text-base" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono tracking-tight">
            {totalTransferred.toLocaleString('tr-TR')} <span className="text-xs font-semibold text-slate-400">Dosya</span>
          </div>
          <div className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
            <CheckOutlined /> 8 Şirketten Otomatik Çekildi
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Bugün Aktarılan</span>
            <CalendarOutlined className="text-emerald-500 text-base" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono tracking-tight">
            +{totalToday.toLocaleString('tr-TR')} <span className="text-xs font-semibold text-slate-400">Dosya</span>
          </div>
          <div className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
            <RiseOutlined /> Günlük Aktarım Aktif
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Sovtaj AI İle İşlenen</span>
            <ThunderboltOutlined className="text-orange-500 text-base" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono tracking-tight">
            {totalAiProcessed.toLocaleString('tr-TR')} <span className="text-xs font-semibold text-slate-400">Dosya</span>
          </div>
          <div className="text-[11px] font-semibold text-orange-600 flex items-center gap-1">
            <CheckCircleFilled /> %99.4 Otomatik Doğrulama
          </div>
        </div>

      </div>

      {/* LIVE EXTENSION IMPORTED FILES SECTION */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white flex items-center justify-center text-xl font-bold shadow-md shadow-emerald-500/20">
              ⚡
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <span>CANLI SİTEDEN AKTARILAN DOSYALAR</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
                  {liveImports.length} Araç Aktarıldı
                </span>
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                pertborsasi.com canlı sisteminden Chrome Eklentisi ile aktarılan gerçek araç ve fotoğraf paketleri
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              Canlı Dinleniyor (CORS POST)
            </span>
          </div>
        </div>

        {liveImports.length === 0 ? (
          <div className="py-8 px-4 text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 font-medium">
            💡 Henüz canlı siteden aktarılmış dosya yok. Canlı <code className="bg-slate-200 text-slate-700 px-1 py-0.5 rounded font-mono">pertborsasi.com</code> detay sayfasında eklentideki <strong>"🚀 Sisteme Aktar"</strong> butonuna basın, buraya anında düşecektir.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {liveImports.map((item, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex items-center justify-between flex-wrap gap-4 shadow-2xs">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 overflow-hidden border border-slate-200 shrink-0 relative flex items-center justify-center text-white text-xl">
                    {item.photos && item.photos[0] ? (
                      <img src={typeof item.photos[0] === 'string' ? item.photos[0] : item.photos[0].url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      '🚗'
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-sm">{item.markaModel}</span>
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold text-[10px] font-mono">{item.plaka}</span>
                    </div>
                    <div className="text-xs text-slate-400 font-medium mt-1 flex items-center gap-3">
                      <span>Dosya No: <strong className="text-slate-700 font-mono">{item.dosyaNo || item.ihaleNo}</strong></span>
                      <span>Fotoğraf: <strong className="text-emerald-600 font-mono">{item.photosCount || (item.photos ? item.photos.length : 0)} Adet</strong></span>
                      <span>Saat: <strong className="text-slate-600">{new Date(item.receivedAt || Date.now()).toLocaleTimeString('tr-TR')}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
                    <CheckCircleFilled className="text-emerald-500" />
                    Lokale Aktarıldı
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modern Crisp Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">
            Sigorta Şirketi Bazlı Aktarım Tablosu
          </h2>
          <span className="text-xs text-slate-400 font-medium">
            Toplam {filteredData.length} şirket listeleniyor
          </span>
        </div>

        <div className="custom-vehicle-table">
          <Table 
            columns={columns}
            dataSource={filteredData}
            pagination={false}
            rowKey="key"
            size="middle"
            locale={{
              emptyText: (
                <div className="py-12 px-6 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 text-2xl shadow-2xs">
                    <InboxOutlined />
                  </div>
                  <div className="space-y-1 max-w-sm">
                    <div className="text-sm font-extrabold text-slate-900 tracking-tight">
                      Aradığınız Sigorta Şirketi Bulunamadı
                    </div>
                    <p className="text-xs text-slate-500 font-normal leading-relaxed">
                      Lütfen şirket adını kontrol edin veya aramayı temizleyerek tekrar deneyin.
                    </p>
                  </div>
                  <div className="pt-2">
                    <Button
                      onClick={() => setSearchText('')}
                      icon={<ReloadOutlined />}
                      className="!rounded-xl !bg-orange-50 !text-[#e05a00] !border-orange-200 font-semibold !text-xs hover:!bg-orange-100 cursor-pointer"
                    >
                      Aramayı Temizle
                    </Button>
                  </div>
                </div>
              )
            }}
          />
        </div>
      </div>

    </div>
  );
}
