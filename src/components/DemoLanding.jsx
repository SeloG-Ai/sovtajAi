import React, { useState, useEffect, useRef } from 'react';
import { 
  ThunderboltOutlined, 
  RocketOutlined, 
  SafetyCertificateOutlined,
  CheckOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';

// Insurance company badge list with levitating parameters & logo images from public/
const insuranceCompanies = [
  { id: 'anadolu', name: 'Anadolu Sigorta', count: '14 Dosya', color: '#2563eb', logoUrl: '/anadolu.jpg', x: 8, y: 15, delay: '0s', speed: 'animate-float-slow' },
  { id: 'doga', name: 'Doğa Sigorta', count: '11 Dosya', color: '#059669', logoUrl: '/doga.jpg', x: 20, y: 28, delay: '0.6s', speed: 'animate-float-mid' },
  { id: 'unico', name: 'Unico Sigorta', count: '8 Dosya', color: '#dc2626', logoUrl: '/unico.jpg', x: 6, y: 44, delay: '1.2s', speed: 'animate-float-slow' },
  { id: 'hepiyi', name: 'Hepiyi Sigorta', count: '9 Dosya', color: '#d97706', logoUrl: '/hepiyi.jpg', x: 22, y: 60, delay: '0.4s', speed: 'animate-float-fast' },
  { id: 'ankara', name: 'Ankara Sigorta', count: '8 Dosya', color: '#0284c7', logoUrl: '/ankara.jpg', x: 9, y: 76, delay: '0.9s', speed: 'animate-float-mid' },
  { id: 'turkiye', name: 'Türkiye Sigorta', count: '5 Dosya', color: '#b91c1c', logoUrl: '/turkiye.jpg', x: 29, y: 16, delay: '1.5s', speed: 'animate-float-fast' },
  { id: 'sompo', name: 'Sompo Sigorta', count: '4 Dosya', color: '#ea580c', logoUrl: '/sompo.jpg', x: 31, y: 48, delay: '0.3s', speed: 'animate-float-mid' },
  { id: 'axa', name: 'AXA Sigorta', count: '3 Dosya', color: '#1d4ed8', logoUrl: '/axa.jpg', x: 28, y: 78, delay: '1.1s', speed: 'animate-float-slow' },
];

export default function DemoLanding({ onComplete }) {
  const [isFetching, setIsFetching] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeLog, setActiveLog] = useState('');
  const [completedCount, setCompletedCount] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  const containerRef = useRef(null);
  const logoRef = useRef(null);
  const badgeRefs = useRef({});

  const [svgPaths, setSvgPaths] = useState([]);

  // Handle "Demoyu Başlat" action
  const handleStartDemo = () => {
    setIsFetching(true);
  };

  // 8-Second data fetching timer & progress simulation
  useEffect(() => {
    if (!isFetching) return;

    const duration = 8000; // 8 seconds
    const intervalTime = 50; // update every 50ms
    const totalSteps = duration / intervalTime;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const currentProgress = Math.min(100, Math.round((step / totalSteps) * 100));
      setProgress(currentProgress);

      // Dynamic log messages based on progress percentage (clean text without icons)
      if (currentProgress < 20) {
        setActiveLog('Sigorta şirketleri API servislerine bağlanılıyor...');
        setCompletedCount(Math.min(8, Math.floor((currentProgress / 20) * 8)));
      } else if (currentProgress < 45) {
        setActiveLog('Anadolu & Doğa Sigorta ihale verileri çekiliyor...');
        setCompletedCount(Math.min(22, 8 + Math.floor(((currentProgress - 20) / 25) * 14)));
      } else if (currentProgress < 70) {
        setActiveLog('Sovtaj.AI ihale belgelerini ve eksper verilerini analiz ediyor...');
        setCompletedCount(Math.min(38, 22 + Math.floor(((currentProgress - 45) / 25) * 16)));
      } else if (currentProgress < 92) {
        setActiveLog('Unico, Hepiyi & Ankara Sigorta dosyaları senkronize ediliyor...');
        setCompletedCount(Math.min(48, 38 + Math.floor(((currentProgress - 70) / 22) * 10)));
      } else {
        setActiveLog('50 Adet aktif ihale dosyası başarıyla senkronize edildi! Açılıyor...');
        setCompletedCount(50);
      }

      if (step >= totalSteps) {
        clearInterval(timer);
        // Start smooth fadeout transition
        setTimeout(() => {
          setIsFadingOut(true);
          setTimeout(() => {
            if (onComplete) onComplete();
          }, 650); // fade duration
        }, 300);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isFetching, onComplete]);

  // Recalculate SVG connection paths dynamically between levitating badges and central logo
  useEffect(() => {
    if (!isFetching) return;

    const calculatePaths = () => {
      if (!containerRef.current || !logoRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const logoRect = logoRef.current.getBoundingClientRect();

      const logoCenterX = logoRect.left + logoRect.width / 2 - containerRect.left;
      const logoCenterY = logoRect.top + logoRect.height / 2 - containerRect.top;

      const newPaths = insuranceCompanies.map((item) => {
        const badgeEl = badgeRefs.current[item.id];
        if (!badgeEl) return null;

        const badgeRect = badgeEl.getBoundingClientRect();
        const badgeX = badgeRect.left + badgeRect.width / 2 - containerRect.left;
        const badgeY = badgeRect.top + badgeRect.height / 2 - containerRect.top;

        // Curved Bezier control points for organic flow
        const dx = logoCenterX - badgeX;
        const cx1 = badgeX + dx * 0.45;
        const cy1 = badgeY - 20;
        const cx2 = badgeX + dx * 0.75;
        const cy2 = logoCenterY + 20;

        return {
          id: item.id,
          path: `M ${badgeX} ${badgeY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${logoCenterX} ${logoCenterY}`,
          color: item.color,
          startX: badgeX,
          startY: badgeY,
          endX: logoCenterX,
          endY: logoCenterY
        };
      }).filter(Boolean);

      setSvgPaths(newPaths);
    };

    calculatePaths();
    const interval = setInterval(calculatePaths, 80); // re-calc for levitating movements
    window.addEventListener('resize', calculatePaths);

    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', calculatePaths);
    };
  }, [isFetching]);

  return (
    <div 
      ref={containerRef}
      className={`fixed inset-0 w-screen h-screen bg-slate-50 text-slate-800 flex flex-col justify-center items-center overflow-hidden select-none z-[9999] transition-all duration-700 ${isFadingOut ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'}`}
    >
      {/* Background light ambient glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-orange-400/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-blue-400/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-[600px] h-[600px] bg-amber-400/15 rounded-full blur-[150px] pointer-events-none" />
      
      {/* Light subtle tech grid background */}
      <div 
        className="absolute inset-0 opacity-[0.05] pointer-events-none" 
        style={{ 
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(0,0,0,0.8) 1px, transparent 0)', 
          backgroundSize: '36px 36px' 
        }} 
      />

      {/* SVG Container for Looping Stream Lines from Insurance Badges to Sovtaj.AI Logo */}
      {isFetching && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          {svgPaths.map((p) => (
            <g key={p.id}>
              {/* Background faint grey path */}
              <path
                d={p.path}
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              {/* Animated stroke line in flat grey */}
              <path
                d={p.path}
                fill="none"
                stroke="#64748b"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="svg-dash-loop opacity-80"
              />
            </g>
          ))}
        </svg>
      )}

      {/* Main Canvas Area */}
      <div className="relative w-full h-full flex items-center justify-center px-12 z-20">
        
        {/* ================= LEFT SIDE: LEVITATING INSURANCE LOGOS ================= */}
        {isFetching && (
          <div className="absolute left-6 top-0 w-[42%] h-full pointer-events-none z-20">
            {insuranceCompanies.map((comp) => (
              <div
                key={comp.id}
                ref={(el) => (badgeRefs.current[comp.id] = el)}
                className={`absolute ${comp.speed} transition-all duration-500`}
                style={{
                  top: `${comp.y}%`,
                  left: `${comp.x}%`,
                  animationDelay: comp.delay,
                }}
              >
                <div className="relative group">
                  {/* Outer pulse aura */}
                  <div className="absolute -inset-1 rounded-2xl bg-slate-300/40 blur-md opacity-60 group-hover:opacity-100 transition duration-300" />

                  {/* White Circular / Rounded Badge Body */}
                  <div className="relative px-4 py-3 bg-white/95 backdrop-blur-xl rounded-2xl border border-slate-200/90 shadow-[0_10px_25px_rgba(0,0,0,0.06)] flex items-center gap-3 hover:scale-105 transition-transform duration-300 pointer-events-auto">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 p-1 flex items-center justify-center shadow-xs overflow-hidden">
                      <img 
                        src={comp.logoUrl} 
                        alt={comp.name} 
                        className="w-full h-full object-contain rounded-lg"
                      />
                    </div>
                    <div className="pr-1">
                      <div className="text-xs font-extrabold text-slate-800 tracking-wide leading-tight">
                        {comp.name}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 flex items-center gap-1 mt-0.5">
                        <CheckOutlined className="text-emerald-500 text-[9px]" />
                        <span>{comp.count}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= CENTER/RIGHT: MAIN SOVTAJ.AI LOGO & DEMO ACTIONS ================= */}
        <div className={`flex flex-col items-center text-center transition-all duration-700 max-w-2xl mx-auto z-30 ${isFetching ? 'translate-x-32 scale-105' : ''}`}>
          
          {/* Main Sovtaj.AI Logo Container */}
          <div 
            ref={logoRef}
            className={`relative mb-8 transition-all duration-700 ${
              isFetching 
                ? 'scale-110 p-[4px] rounded-[30px] overflow-hidden shadow-[0_10px_35px_rgba(224,90,0,0.2)]' 
                : 'animate-logo-entrance p-[1px] rounded-[30px]'
            }`}
          >
            {/* Moving Gradient Border Ring on fetching (YouTube Subscribe Style) */}
            {isFetching && (
              <div className="animated-border-spinner pointer-events-none" />
            )}

            <div className="relative px-8 py-5 rounded-[26px] bg-white border border-slate-200/90 shadow-xs flex items-center gap-4 z-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#e05a00] to-[#ff7300] flex items-center justify-center text-white shadow-lg shadow-orange-500/30 border border-white/40 text-3xl font-black">
                <ThunderboltOutlined />
              </div>
              <div className="text-left">
                <div className="text-4xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                  <span>Sovtaj</span>
                  <span className="text-[#e05a00]">.AI</span>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-orange-100 text-[#e05a00] border border-orange-200 font-extrabold uppercase tracking-wider">
                    PRO DEMO
                  </span>
                </div>
                <div className="text-[11px] font-bold tracking-widest text-slate-400 uppercase mt-0.5">
                  HASARLI ARAÇ İHALE PLATFORMU
                </div>
              </div>
            </div>
          </div>

          {/* Intro Description / Tagline (Visible in Stage 1) */}
          {!isFetching ? (
            <div className="space-y-6 animate-logo-entrance" style={{ animationDelay: '0.2s' }}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200 shadow-xs text-xs font-semibold text-slate-600">
                <SafetyCertificateOutlined className="text-orange-500" />
                <span>Yapay Zeka Destekli Otomatik Hasar ve Sovtaj Analiz Sistemi</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                Canlı Sigorta İhale Verilerine <br />
                <span className="bg-gradient-to-r from-[#e05a00] via-orange-500 to-amber-600 bg-clip-text text-transparent">
                  Anında Erişin ve Otomatik İnceleyin
                </span>
              </h1>

              <p className="text-slate-500 text-sm max-w-lg mx-auto leading-relaxed font-medium">
                Anadolu, Doğa, Unico, Hepiyi ve Ankara Sigorta dahil tüm anlaşmalı kurumların güncel ihale dosyalarını tek tıkla çekin, yapay zeka ile otomatik sınıflandırın.
              </p>

              {/* Demoyu Başlat Action Button */}
              <div className="pt-4">
                <button
                  onClick={handleStartDemo}
                  className="group relative inline-flex items-center justify-center gap-3 px-10 py-4 text-base font-bold text-white bg-gradient-to-r from-[#e05a00] via-orange-500 to-[#ff7300] rounded-2xl shadow-[0_10px_30px_rgba(224,90,0,0.35)] hover:shadow-[0_15px_40px_rgba(224,90,0,0.5)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer overflow-hidden border border-white/30"
                >
                  <span className="absolute inset-0 w-full h-full bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
                  <RocketOutlined className="text-xl group-hover:translate-x-1 transition-transform" />
                  <span>DEMOYU BAŞLAT</span>
                  <ArrowRightOutlined className="text-sm opacity-80 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ) : (
            /* Data Fetching Info (Visible in Stage 2 - 8 Seconds) */
            <div className="space-y-4 w-full max-w-lg mx-auto">
              <div className="text-lg font-bold text-slate-800 tracking-wide">
                Sigorta Şirketlerinden Dosyalar Çekiliyor
              </div>

              {/* Progress Bar Container - Flat Soft Black */}
              <div className="relative w-full bg-slate-200/90 h-3 rounded-full overflow-hidden border border-slate-300/70 p-0.5 shadow-inner">
                <div 
                  className="h-full bg-slate-900 rounded-full transition-all duration-75 ease-out shadow-xs"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Percentage & Live Log (Clean, Icon-less) */}
              <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
                <span>{activeLog}</span>
                <span className="font-mono text-slate-900 font-extrabold text-sm ml-3">
                  %{progress}
                </span>
              </div>

              {/* Completed Files Badge (Clean, Icon-less) */}
              <div className="pt-2 flex justify-center">
                <div className="px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-xs text-xs font-semibold text-slate-700">
                  <span>Aktarımı Tamamlanan Dosya Sayısı: <strong className="text-slate-900 font-bold">{completedCount} / 50</strong></span>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
