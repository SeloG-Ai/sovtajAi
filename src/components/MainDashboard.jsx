import React, { useState } from 'react';
import { 
  Input, 
  Select, 
  Button, 
  Table, 
  Tooltip,
  Avatar
} from 'antd';
import { 
  SearchOutlined, 
  FilterOutlined, 
  CheckCircleFilled,
  EnvironmentOutlined, 
  ThunderboltOutlined, 
  BellOutlined, 
  ReloadOutlined, 
  LogoutOutlined, 
  HomeOutlined, 
  UnorderedListOutlined, 
  FileTextOutlined,
  ExportOutlined,
  ToolOutlined,
  SafetyCertificateOutlined,
  ClockCircleFilled,
  ExclamationCircleFilled,
  SendOutlined,
  CloudDownloadOutlined,
  InboxOutlined
} from '@ant-design/icons';
import FileTransferDashboard from './FileTransferDashboard';
import VehicleDetailView from './VehicleDetailView';
import vehicleDbData from '../data/vehicleDatabase.json';

// Base mock vehicles data with zero "İşleme Hatası" entries
const baseVehicles = [
  { id: '205703', ihaleNo: '2028-1072440999', dosyaNo: '2026111024092-0', aiDurumu: 'islemeBitti', aiDurumuText: 'İşleme Bitti', plaka: '34 TH 5020', ruhsatTuru: 'Çekme Belgeli', markaModel: '2021 TOYOTA COROLLA 1.5 VISION', sigorta: 'Anadolu Sigorta', eksper: 'Sertaç Onay', baslangicTarihi: '26.07.2026 09:00', bitisTarihi: '28.07.2026 15:00' },
  { id: '205702', ihaleNo: '2028-1272440319', dosyaNo: '102650717203001', aiDurumu: 'islemeBitti', aiDurumuText: 'İşleme Bitti', plaka: '49ABK782', ruhsatTuru: 'Çekme Belgeli', markaModel: '2026 MOTORSİKLET R...', sigorta: 'Anadolu Sigorta', eksper: 'Neşet Beşir', baslangicTarihi: '24.07.2026 10:00', bitisTarihi: '26.07.2026 15:29' },
  { id: '205701', ihaleNo: '2028-1072440220', dosyaNo: '783f5613', aiDurumu: 'islemeBitti', aiDurumuText: 'İşleme Bitti', plaka: '16BFA858', ruhsatTuru: 'Çekme Belgeli', markaModel: '2023 FIAT DOBLO CARGO MAXI 1.5...', sigorta: 'Doğa Sigorta', eksper: 'Nedim Kırım', baslangicTarihi: '24.07.2026 11:30', bitisTarihi: '26.07.2026 15:00' },
  { id: '205699', ihaleNo: '2028-1072440215', dosyaNo: '2925989', aiDurumu: 'isleniyor', aiDurumuText: 'İşleniyor', plaka: '34BF351', ruhsatTuru: 'Çekme Belgeli', markaModel: '2018 MOTORSİKLET...', sigorta: 'Doğa Sigorta', eksper: 'Berk Yumuk', baslangicTarihi: '24.07.2026 09:15', bitisTarihi: '26.07.2026 15:08' },
  { id: '205698', ihaleNo: '2028-1072440205', dosyaNo: '387d7d8', aiDurumu: 'sirada', aiDurumuText: 'Sırada', plaka: '34L6B267', ruhsatTuru: 'Çekme Belgeli', markaModel: '2015 CITROEN JUMPER MINIBUS...', sigorta: 'Doğa Sigorta', eksper: 'Oktay Şahin', baslangicTarihi: '24.07.2026 14:00', bitisTarihi: '26.07.2026 15:08' },
  { id: '205695', ihaleNo: '2028-[#672433/11]', dosyaNo: '6762067850-1', aiDurumu: 'gonderildi', aiDurumuText: 'Gönderildi', plaka: '34E3507', ruhsatTuru: 'Çekme Belgeli', markaModel: '2013 FORD FIESTA TITANIUM 5K 1.6I...', sigorta: 'Unico Sigorta', eksper: '-', baslangicTarihi: '24.07.2026 13:45', bitisTarihi: '26.07.2026 15:08' },
  { id: '205694', ihaleNo: '2028-3072433814', dosyaNo: '2026551043895-0', aiDurumu: 'islemeBitti', aiDurumuText: 'İşleme Bitti', plaka: '031A997', ruhsatTuru: 'Çekme Belgeli', markaModel: '2023 HYUNDAI I20 N 1.4 T-GDI', sigorta: 'Hepiyi Sigorta', eksper: 'ADEM DÜRLÜ', baslangicTarihi: '25.07.2026 09:00', bitisTarihi: '26.07.2026 15:08' },
  { id: '205693', ihaleNo: '2028-3072433812', dosyaNo: '2026101085783-0', aiDurumu: 'islemeBitti', aiDurumuText: 'İşleme Bitti', plaka: '25IB242', ruhsatTuru: 'Çekme Belgeli', markaModel: '2022 MERCEDES VITO TOURER...', sigorta: 'Hepiyi Sigorta', eksper: 'ADEM DÜRLÜ', baslangicTarihi: '25.07.2026 10:20', bitisTarihi: '26.07.2026 15:08' },
  { id: '205692', ihaleNo: '2028-3072433811', dosyaNo: '2026101083977-1', aiDurumu: 'gonderilmeyenler', aiDurumuText: 'Gönderilmeyenler', plaka: '70AB2867', ruhsatTuru: 'Çekme Belgeli', markaModel: '2012 TOFAŞ-FIAT DOBLO...', sigorta: 'Hepiyi Sigorta', eksper: 'ADEM DÜRLÜ', baslangicTarihi: '25.07.2026 11:00', bitisTarihi: '26.07.2026 15:08' },
  { id: '205691', ihaleNo: '2028-1572433441', dosyaNo: '00301739020-1', aiDurumu: 'islemeBitti', aiDurumuText: 'İşleme Bitti', plaka: '06CET349', ruhsatTuru: 'Çekme Belgeli', markaModel: '2013 SEAT IBIZA STYLANCE 1.2 TSI...', sigorta: 'Ankara Sigorta', eksper: 'Muhammed Kılınç', baslangicTarihi: '25.07.2026 12:30', bitisTarihi: '26.07.2026 15:59' },
  { id: '205690', ihaleNo: '2028-1572433337', dosyaNo: '003001736194-1', aiDurumu: 'islemeBitti', aiDurumuText: 'İşleme Bitti', plaka: '07DH0563', ruhsatTuru: 'Hurda Belgeli', markaModel: '2002 PEUGEOT 307 1.6 XT...', sigorta: 'Ankara Sigorta', eksper: 'İrem Çakırcalı', baslangicTarihi: '25.07.2026 13:00', bitisTarihi: '26.07.2026 15:59' }
];

// List of all AI Statuses matching dropdown screenshot
const aiStatusList = [
  { aiDurumu: 'gonderildi', aiDurumuText: 'Gönderildi' },
  { aiDurumu: 'sirada', aiDurumuText: 'Sırada' },
  { aiDurumu: 'isleniyor', aiDurumuText: 'İşleniyor' },
  { aiDurumu: 'islemeBitti', aiDurumuText: 'İşleme Bitti' },
  { aiDurumu: 'sirada', aiDurumuText: 'Sırada' },
  { aiDurumu: 'gonderilmeyenler', aiDurumuText: 'Gönderilmeyenler' }
];

// Generate 50 realistic rows
const vehicles50 = Array.from({ length: 50 }, (_, idx) => {
  const template = baseVehicles[idx % baseVehicles.length];
  
  let aiStatusOverride = {};
  if (idx < 15) {
    // Page 1 (10 items) + Page 2 half (5 items) -> "İşleme Bitti"
    aiStatusOverride = { aiDurumu: 'islemeBitti', aiDurumuText: 'İşleme Bitti' };
  } else {
    // Remaining items -> Varied AI statuses matching dropdown
    aiStatusOverride = aiStatusList[(idx * 7 + 2) % aiStatusList.length];
  }

  return {
    ...template,
    ...aiStatusOverride,
    key: String(idx + 1),
    id: String(205702 - idx),
    statu: idx < 15 ? 'Bekleyen' : 'Araç Sisteme Girildi'
  };
});

export default function MainDashboard({ onLogout, onSelectDetail }) {
  const [activeTab, setActiveTab] = useState('liste');
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [selectedAiFilter, setSelectedAiFilter] = useState('all');
  const [selectedStatuFilter, setSelectedStatuFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  // Load vehicles from vehicleDatabase.json + fallback mock list
  const loadDatabaseVehicles = React.useCallback(() => {
    try {
      if (Array.isArray(vehicleDbData) && vehicleDbData.length > 0) {
        const formattedDb = vehicleDbData.map((v, i) => ({
          ...v,
          key: v.id ? `db-${v.id}` : `db-idx-${i}`,
          id: String(v.id || v.dosyaNo || i),
          ihaleNo: v.ihaleNo ? (String(v.ihaleNo).startsWith('#') ? v.ihaleNo : `#${v.ihaleNo}`) : `#${v.dosyaNo}`,
          dosyaNo: String(v.dosyaNo || v.ihaleNo || '').replace(/^#/, ''),
          plaka: v.plaka || '34 CVS 214',
          markaModel: v.markaModel || 'Araç Detayı',
          aiDurumu: v.aiDurumu || 'islemeBitti',
          aiDurumuText: v.aiDurumuText || 'İşleme Bitti',
          statu: v.statu || 'Araç Sisteme Girildi'
        }));
        
        return formattedDb;
      }
    } catch (e) {
      console.error('Error loading vehicleDatabase.json:', e);
    }
    return [];
  }, []);

  const [vehicles, setVehicles] = useState(loadDatabaseVehicles);

  // Synchronize database state from API on load
  const syncDatabase = React.useCallback(async () => {
    try {
      const res = await fetch('/api/import-vehicle');
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const formattedDb = data.map((v, i) => ({
          ...v,
          key: v.id ? `db-${v.id}` : `db-idx-${i}`,
          id: String(v.id || v.dosyaNo || i),
          ihaleNo: v.ihaleNo ? (String(v.ihaleNo).startsWith('#') ? v.ihaleNo : `#${v.ihaleNo}`) : `#${v.dosyaNo}`,
          dosyaNo: String(v.dosyaNo || v.ihaleNo || '').replace(/^#/, ''),
          plaka: v.plaka || '34 CVS 214',
          markaModel: v.markaModel || 'Araç Detayı',
          aiDurumu: v.aiDurumu || 'islemeBitti',
          aiDurumuText: v.aiDurumuText || 'İşleme Bitti',
          statu: v.statu || 'Araç Sisteme Girildi'
        }));

        setVehicles(formattedDb);
      }
    } catch (e) {}
  }, []);

  React.useEffect(() => {
    syncDatabase();
  }, [syncDatabase]);

  const handleUpdateVehicleInList = React.useCallback((updatedVehicle) => {
    if (!updatedVehicle) return;
    const uDosya = String(updatedVehicle.dosyaNo || updatedVehicle.id || '').replace(/^#/, '');

    setVehicles(prevVehicles => {
      let matched = false;
      const updatedList = prevVehicles.map(v => {
        const vDosya = String(v.dosyaNo || v.id || '').replace(/^#/, '');
        if (vDosya === uDosya || String(v.id) === String(updatedVehicle.id) || (v.ihaleNo && updatedVehicle.ihaleNo && String(v.ihaleNo) === String(updatedVehicle.ihaleNo))) {
          matched = true;
          return {
            ...v,
            ...updatedVehicle,
            statu: updatedVehicle.statu || 'İhale Sisteme Aktarıldı'
          };
        }
        return v;
      });

      if (!matched && updatedList.length > 0) {
        updatedList[0] = {
          ...updatedList[0],
          ...updatedVehicle,
          statu: updatedVehicle.statu || 'İhale Sisteme Aktarıldı'
        };
      }
      return updatedList;
    });
    setSelectedVehicle(updatedVehicle);
  }, []);

  // Dynamic Browser Window Title Update for Dashboard Tabs
  React.useEffect(() => {
    if (activeTab === 'aktarim') {
      document.title = 'Dosya Aktarım | Pert Borsası 5G';
    } else if (activeTab === 'liste') {
      document.title = 'Araç Listesi | Pert Borsası 5G';
    }
  }, [activeTab]);

  const statusPriority = {
    'islemeBitti': 1,
    'isleniyor': 2,
    'sirada': 3,
    'gonderildi': 4,
    'islemeHatasi': 5,
    'gonderilmeyenler': 6
  };

  const filteredData = vehicles.filter(v => {
    const query = searchText.toLowerCase().trim();
    const matchesSearch = !query || 
      (v.plaka && v.plaka.toLowerCase().includes(query)) ||
      (v.ihaleNo && v.ihaleNo.toLowerCase().includes(query)) ||
      (v.dosyaNo && v.dosyaNo.toLowerCase().includes(query)) ||
      (v.markaModel && v.markaModel.toLowerCase().includes(query)) ||
      (v.sigorta && v.sigorta.toLowerCase().includes(query)) ||
      (v.id && v.id.includes(query));

    const matchesAiFilter = selectedAiFilter === 'all' || v.aiDurumu === selectedAiFilter;
    const matchesStatuFilter = selectedStatuFilter === 'all' || v.statu === selectedStatuFilter;

    return matchesSearch && matchesAiFilter && matchesStatuFilter;
  }).sort((a, b) => {
    const pA = statusPriority[a.aiDurumu] || 99;
    const pB = statusPriority[b.aiDurumu] || 99;
    return pA - pB;
  });

  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, totalItems);
  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const activeFilterCount = (searchText ? 1 : 0) + (selectedAiFilter !== 'all' ? 1 : 0) + (selectedStatuFilter !== 'all' ? 1 : 0);

  const columns = [
    {
      title: 'İHALE NO',
      dataIndex: 'ihaleNo',
      key: 'ihaleNo',
      width: 185,
      render: (text, record) => (
        <div className="space-y-0.5">
          <div className="font-semibold text-slate-900 text-sm tracking-tight">{text}</div>
          <div className="text-xs text-slate-400 font-normal">Dosya: {record.dosyaNo}</div>
        </div>
      )
    },
    {
      title: 'AI DURUMU',
      dataIndex: 'aiDurumuText',
      key: 'aiDurumuText',
      width: 150,
      render: (text, record) => {
        let badgeStyle = "bg-[#e6f4ea] text-[#137333]";
        let IconComponent = CheckCircleFilled;

        if (record.aiDurumu === 'isleniyor') {
          badgeStyle = "bg-amber-50 text-amber-600 border border-amber-200/60";
          IconComponent = ClockCircleFilled;
        } else if (record.aiDurumu === 'sirada') {
          badgeStyle = "bg-slate-100 text-slate-600 border border-slate-200";
          IconComponent = ClockCircleFilled;
        } else if (record.aiDurumu === 'gonderildi') {
          badgeStyle = "bg-sky-50 text-sky-600 border border-sky-200";
          IconComponent = SendOutlined;
        } else if (record.aiDurumu === 'gonderilmeyenler') {
          badgeStyle = "bg-purple-50 text-purple-600 border border-purple-200";
          IconComponent = ExclamationCircleFilled;
        } else if (record.aiDurumu === 'islemeHatasi') {
          badgeStyle = "bg-rose-50 text-rose-600 border border-rose-200";
          IconComponent = ExclamationCircleFilled;
        }

        return (
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-normal whitespace-nowrap shadow-2xs ${badgeStyle}`}>
            <IconComponent className="text-xs shrink-0" />
            <span>{record.aiDurumuText || text}</span>
          </span>
        );
      }
    },
    {
      title: 'PLAKA',
      dataIndex: 'plaka',
      key: 'plaka',
      width: 135,
      render: (text, record) => (
        <div className="space-y-0.5">
          <div className="font-bold text-slate-900 text-sm tracking-wider">{text}</div>
          <div className="text-xs text-slate-400 font-normal flex items-center gap-1">
            <EnvironmentOutlined className="text-slate-300 text-[10px]" />
            {record.ruhsatTuru}
          </div>
        </div>
      )
    },
    {
      title: 'MARKA / MODEL',
      dataIndex: 'markaModel',
      key: 'markaModel',
      width: 240,
      render: (text) => (
        <span className="font-semibold text-slate-800 text-xs uppercase leading-normal block tracking-tight">{text}</span>
      )
    },
    {
      title: 'TARİH ARALIĞI',
      dataIndex: 'bitisTarihi',
      key: 'bitisTarihi',
      width: 195,
      render: (text, record) => (
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="bg-[#e6f4ea] text-[#137333] px-2 py-0.5 rounded font-normal text-xs tracking-tight">
              Başlangıç :
            </span>
            <span className="text-slate-700 font-normal text-xs">
              {record.baslangicTarihi}
            </span>
          </div>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="bg-[#fce8e6] text-[#c5221f] px-2 py-0.5 rounded font-normal text-xs tracking-tight">
              Bitiş :
            </span>
            <span className="text-slate-700 font-normal text-xs">
              {text}
            </span>
          </div>
        </div>
      )
    },
    {
      title: 'STATÜ',
      dataIndex: 'statu',
      key: 'statu',
      width: 145,
      render: (text) => {
        const isAktarildi = text === 'İhale Sisteme Aktarıldı';
        return (
          <span className={`text-xs font-semibold px-3 py-1 rounded-md inline-block whitespace-nowrap ${
            isAktarildi 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs' 
              : 'text-slate-600 bg-slate-100'
          }`}>
            {text}
          </span>
        );
      }
    },
    {
      title: '',
      key: 'actions',
      width: 230,
      align: 'right',
      render: (_, record) => (
        <div className="flex items-center justify-end gap-2">
          {/* Rayiç Capsule Pill Button */}
          <button 
            type="button"
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#fef2f2] text-[#ef4444] border border-[#fca5a5]/40 hover:bg-[#fee2e2] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span className="text-xs">⚡</span> Rayiç
          </button>
          
          {/* Servis Capsule Pill Button */}
          <button 
            type="button"
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#fef2f2] text-[#ef4444] border border-[#fca5a5]/40 hover:bg-[#fee2e2] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <ToolOutlined className="text-xs" /> Servis
          </button>
          
          {/* Detay Capsule Pill Button */}
          <button 
            type="button"
            onClick={() => {
              setSelectedVehicle(record);
              setActiveTab('detay');
              if (onSelectDetail) onSelectDetail(record);
            }}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#eff6ff] text-[#3b82f6] border border-[#93c5fd]/40 hover:bg-[#dbeafe] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <ExportOutlined className="text-xs" /> Detay
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="w-full min-h-screen flex flex-col bg-[#f4f6f9] font-sans">
      
      {/* ================= TOP STICKY NAVBAR ================= */}
      <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-6 flex items-center justify-between shrink-0 shadow-xs">
        
        {/* Brand & Tabs */}
        <div className="flex items-center gap-8">
          
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white font-black text-lg shadow-sm">
              S
            </div>
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">
              Sovtaj<span className="text-orange-500">.AI</span>
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('dosyaAktarim')}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 border cursor-pointer ${
                activeTab === 'dosyaAktarim' 
                  ? 'bg-orange-50 text-[#e05a00] border-orange-200/80 shadow-2xs font-medium' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-transparent'
              }`}
            >
              <CloudDownloadOutlined className="text-base" /> Dosya Aktarım
            </button>
            
            <button
              onClick={() => setActiveTab('liste')}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 border cursor-pointer ${
                activeTab === 'liste' 
                  ? 'bg-orange-50 text-[#e05a00] border-orange-200/80 shadow-2xs font-medium' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-transparent'
              }`}
            >
              <UnorderedListOutlined className="text-base" /> Liste
            </button>

            <button
              onClick={() => setActiveTab('detay')}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 border cursor-pointer ${
                activeTab === 'detay' 
                  ? 'bg-orange-50 text-[#e05a00] border-orange-200/80 shadow-2xs font-medium' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-transparent'
              }`}
            >
              <FileTextOutlined className="text-base" /> Detay
            </button>
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5 px-3 py-1.5 bg-slate-100 rounded-full text-xs font-semibold text-slate-700">
            <Avatar size="small" style={{ backgroundColor: '#e05a00' }}>P</Avatar>
            <span>Pulplab Dev</span>
          </div>

          <div className="flex items-center gap-1.5 border-l border-slate-200 pl-4 text-slate-500">
            <Tooltip title="Bildirimler">
              <button className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors relative">
                <BellOutlined />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-orange-500"></span>
              </button>
            </Tooltip>

            <Tooltip title="Listeyi Yenile">
              <button onClick={syncDatabase} className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer">
                <ReloadOutlined />
              </button>
            </Tooltip>

            <Tooltip title="Çıkış Yap">
              <button onClick={onLogout} className="w-8 h-8 rounded-full hover:bg-slate-100 text-rose-500 flex items-center justify-center transition-colors">
                <LogoutOutlined />
              </button>
            </Tooltip>
          </div>
        </div>

      </header>

      {/* ================= MAIN CONTENT AREA ================= */}
      <main className="w-full p-5 flex flex-col gap-4">
        
        {activeTab === 'dosyaAktarim' ? (
          <FileTransferDashboard />
        ) : activeTab === 'detay' ? (
          <VehicleDetailView 
            vehicle={selectedVehicle} 
            onBack={() => setActiveTab('liste')} 
            onUpdateVehicle={handleUpdateVehicleInList}
          />
        ) : (
          <div className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-sm flex flex-col">
          
          {/* Filter & Search Bar */}
          <div className="p-3.5 border-b border-slate-100 bg-[#fbfcfd] flex items-center justify-between gap-3 flex-wrap rounded-t-2xl">
            
            {/* Search Input */}
            <div className="flex-1 min-w-[280px] max-w-md">
              <Input
                prefix={<SearchOutlined className="text-slate-400 mr-2" />}
                placeholder="İhale no, dosya no, plaka veya ID ile ara..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                allowClear
                size="large"
                className="!rounded-xl !bg-white !border-slate-200 text-sm font-normal shadow-2xs"
              />
            </div>

            {/* Filter Dropdowns */}
            <div className="flex items-center gap-2.5">
              
              {/* AI Durumu Filter */}
              <Select
                value={selectedAiFilter}
                onChange={(val) => setSelectedAiFilter(val)}
                style={{ width: 175 }}
                size="large"
                className="custom-select-cyan"
                options={[
                  { value: 'all', label: 'Tüm AI Durumları' },
                  { value: 'gonderildi', label: 'Gönderildi' },
                  { value: 'sirada', label: 'Sırada' },
                  { value: 'isleniyor', label: 'İşleniyor' },
                  { value: 'islemeBitti', label: 'İşleme Bitti' },
                  { value: 'islemeHatasi', label: 'İşleme Hatası' },
                  { value: 'gonderilmeyenler', label: 'Gönderilmeyenler' }
                ]}
              />

              {/* Status Filter 2 */}
              <Select
                value={selectedStatuFilter}
                onChange={(val) => setSelectedStatuFilter(val)}
                style={{ width: 185 }}
                size="large"
                className="custom-select-green"
                options={[
                  { value: 'all', label: 'Tüm Statüler' },
                  { value: 'Araç Sisteme Girildi', label: 'Araç Sisteme Girildi' },
                  { value: 'Bekleyen', label: 'Bekleyen' }
                ]}
              />

              {/* Filter Button */}
              <Button 
                size="large"
                icon={<FilterOutlined />}
                className="!rounded-xl !border-slate-200 !text-slate-700 font-semibold !text-xs flex items-center"
              >
                Filtreler {activeFilterCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </Button>

              <button 
                onClick={() => {
                  setSearchText('');
                  setSelectedAiFilter('all');
                  setSelectedStatuFilter('all');
                  setCurrentPage(1);
                }}
                className="text-xs font-semibold text-slate-400 hover:text-slate-600 px-2 cursor-pointer"
              >
                Temizle
              </button>

              <Button 
                type="primary"
                size="large"
                icon={<SearchOutlined />}
                onClick={() => setCurrentPage(1)}
                style={{ backgroundColor: '#2563eb', borderColor: '#2563eb', borderRadius: '12px' }}
                className="font-bold !px-5 text-sm cursor-pointer"
              >
                Ara
              </Button>
            </div>

          </div>

          {/* Table Container */}
          <div className="w-full">
            <Table
              columns={columns}
              dataSource={paginatedData}
              pagination={false}
              size="middle"
              rowKey="key"
              className="custom-vehicle-table"
              locale={{
                emptyText: (
                  <div className="py-12 px-6 flex flex-col items-center justify-center text-center space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 text-2xl shadow-2xs">
                      <InboxOutlined />
                    </div>
                    <div className="space-y-1 max-w-sm">
                      <div className="text-sm font-extrabold text-slate-900 tracking-tight">
                        Aradığınız Kriterlere Uygun İhale Dosyası Bulunamadı
                      </div>
                      <p className="text-xs text-slate-500 font-normal leading-relaxed">
                        Lütfen arama teriminizi kontrol edin veya filtreleri temizleyerek tekrar deneyin.
                      </p>
                    </div>
                    <div className="pt-2">
                      <Button
                        onClick={() => {
                          setSearchText('');
                          setSelectedAiFilter('all');
                          setSelectedStatuFilter('all');
                          setCurrentPage(1);
                        }}
                        icon={<ReloadOutlined />}
                        className="!rounded-xl !bg-orange-50 !text-[#e05a00] !border-orange-200 font-semibold !text-xs hover:!bg-orange-100 cursor-pointer"
                      >
                        Filtreleri Sıfırla
                      </Button>
                    </div>
                  </div>
                )
              }}
            />
          </div>

          {/* Footer Bar / Pagination */}
          <div className="p-4 border-t border-slate-100 bg-white flex items-center justify-between text-sm text-slate-600 font-normal rounded-b-2xl">
            <div>
              Toplam <strong className="text-slate-900 font-semibold">{totalItems}</strong> kayıttan <strong className="text-slate-900 font-semibold">{startIndex} - {endIndex}</strong> arası gösteriliyor
            </div>

            <div className="flex items-center gap-2">
              <Button 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="!rounded-md !text-sm font-medium cursor-pointer h-9 px-3.5"
              >
                Önceki
              </Button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <Button 
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`!rounded-md !text-sm font-medium cursor-pointer h-9 min-w-9 px-2.5 ${
                    currentPage === page 
                      ? '!bg-slate-900 !text-white !border-slate-900 shadow-2xs font-semibold' 
                      : '!bg-white !text-slate-700 !border-slate-200 hover:!bg-slate-50'
                  }`}
                >
                  {page}
                </Button>
              ))}

              <Button 
                disabled={currentPage === totalPages || totalItems === 0}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="!rounded-md !text-sm font-medium cursor-pointer h-9 px-3.5"
              >
                Sonraki
              </Button>
            </div>
          </div>

        </div>
        )}
      </main>

      {/* Powered by Pulp Footer */}
      <footer className="h-10 bg-white border-t border-slate-200/60 px-6 flex items-center justify-between text-[11px] text-slate-400 font-medium shrink-0 mt-auto">
        <div>© 2026 Sovtaj.AI — Sigorta Araç İhale & Yapay Zeka Platformu</div>
        <div className="flex items-center gap-1 font-semibold text-slate-500">
          POWERED BY <span className="text-orange-600 font-extrabold">Pulp</span>
        </div>
      </footer>

    </div>
  );
}
