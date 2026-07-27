import React, { useState } from 'react';
import { Input, Button, Form, ConfigProvider, theme } from 'antd';
import { 
  UserOutlined, 
  LockOutlined, 
  ArrowRightOutlined, 
  BulbOutlined, 
  RocketOutlined, 
  MoonOutlined, 
  SunOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';

const defaultFontFamily = 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"';

export default function LoginScreen({ onLoginSuccess }) {
  const [isDark, setIsDark] = useState(false);
  const [loading, setLoading] = useState(false);

  const onFinish = (values) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (onLoginSuccess) {
        onLoginSuccess(values);
      }
    }, 600);
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: '#e05a00',
          borderRadius: 12,
          fontFamily: defaultFontFamily
        }
      }}
    >
      <div className={`w-screen h-screen flex flex-row overflow-hidden select-none ${isDark ? 'bg-[#0f1115] text-white' : 'bg-white text-slate-800'}`}>
        
        {/* ================= LEFT HALF - DARK BRAND & AI FEATURES ================= */}
        <div className="relative w-[50vw] h-full bg-gradient-to-br from-[#17191d] via-[#24211d] to-[#1c1815] text-white flex flex-col justify-between p-12 overflow-hidden border-r border-white/5">
          
          {/* Subtle warm ambient glows */}
          <div className="absolute top-[-10%] left-[-10%] w-[450px] h-[450px] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-orange-600/15 rounded-full blur-[140px] pointer-events-none" />

          {/* Top Marquee Banner */}
          <div className="w-full overflow-hidden whitespace-nowrap pt-1 pb-4 relative z-10 opacity-85">
            <div className="ticker-track flex items-center gap-8 text-xs font-black tracking-wider text-white/90 uppercase">
              <span>YAPAY ZEKA DESTEKLİ ✦ HIZLI ✦ GELİŞMİŞ ✦ SOVTAJ.AI HASARLI ARAÇ İHALE PLATFORMU ✦ OTOMATİK VERİ DOĞRULAMA ✦</span>
              <span>YAPAY ZEKA DESTEKLİ ✦ HIZLI ✦ GELİŞMİŞ ✦ SOVTAJ.AI HASARLI ARAÇ İHALE PLATFORMU ✦ OTOMATİK VERİ DOĞRULAMA ✦</span>
            </div>
          </div>

          {/* Center Main Hero & Features */}
          <div className="my-auto max-w-lg w-full mx-auto relative z-10 space-y-10">
            
            {/* Title Block */}
            <div className="space-y-3">
              <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white">
                İhale Yönetim <span className="text-[#f58220]">Sistemi</span>
              </h1>
              <p className="text-slate-300 text-sm font-normal leading-relaxed">
                Yapay zeka destekli ihale inceleme ve yönetim platformu. Hızlı, güvenli ve akıllı çözümler.
              </p>
            </div>

            {/* Feature Cards matching reference screenshot */}
            <div className="space-y-4">
              
              {/* Card 1: Akıllı Analiz */}
              <div className="p-4 rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/10 flex items-center gap-4 transition-transform hover:translate-y-[-2px]">
                <div className="w-12 h-12 rounded-xl bg-[#ebb000] flex items-center justify-center text-white text-xl font-bold shrink-0 shadow-md shadow-amber-500/20">
                  <BulbOutlined />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">Akıllı Analiz</h3>
                  <p className="text-slate-300 text-xs mt-0.5">
                    Veri odaklı kararlar ile maksimum verimlilik.
                  </p>
                </div>
              </div>

              {/* Card 2: Hızlı Entegrasyon */}
              <div className="p-4 rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/10 flex items-center gap-4 transition-transform hover:translate-y-[-2px]">
                <div className="w-12 h-12 rounded-xl bg-[#e44f26] flex items-center justify-center text-white text-xl font-bold shrink-0 shadow-md shadow-orange-600/20">
                  <RocketOutlined />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">Hızlı Entegrasyon</h3>
                  <p className="text-slate-300 text-xs mt-0.5">
                    Mevcut sistemlerle kusursuz ve hızlı uyum.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Footer Logo */}
          <div className="relative z-10 text-xs font-semibold text-slate-400 tracking-wider flex items-center gap-2">
            <span>POWERED BY</span>
            <span className="text-white font-black tracking-widest flex items-center gap-1.5 text-xs">
              <ThunderboltOutlined className="text-orange-500" />
              Pulp
            </span>
          </div>

        </div>

        {/* ================= RIGHT HALF - FORM SECTION ================= */}
        <div className={`relative w-[50vw] h-full flex flex-col justify-between p-12 lg:p-16 overflow-y-auto ${isDark ? 'bg-[#121418]' : 'bg-[#ffffff]'}`}>
          
          {/* Abstract background shapes matching reference */}
          <div className={`absolute top-0 right-0 w-[380px] h-[380px] rounded-bl-[160px] pointer-events-none ${isDark ? 'bg-white/[0.02]' : 'bg-[#fcf7ef]'}`} />
          <div className={`absolute bottom-0 left-0 w-[240px] h-[240px] rounded-tr-[120px] pointer-events-none ${isDark ? 'bg-white/[0.01]' : 'bg-[#faf6f0]'}`} />

          {/* Top Controls */}
          <div className="flex items-center justify-end relative z-10">
            <button
              type="button"
              onClick={() => setIsDark(!isDark)}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all border ${
                isDark 
                  ? 'bg-slate-800 text-amber-400 border-slate-700 hover:bg-slate-700' 
                  : 'bg-white text-slate-700 border-slate-200 shadow-sm hover:bg-slate-50'
              }`}
            >
              {isDark ? <SunOutlined className="text-base" /> : <MoonOutlined className="text-base" />}
            </button>
          </div>

          {/* Center Login Container */}
          <div className="my-auto max-w-sm w-full mx-auto relative z-10 py-4">
            
            {/* Logo */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center gap-2.5 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#e05a00] flex items-center justify-center text-white font-black text-xl shadow-md shadow-orange-500/30">
                  S
                </div>
                <div className="text-left leading-tight">
                  <span className={`text-2xl font-black ${isDark ? 'text-white' : 'text-[#1c1c1c]'}`}>
                    Sovtaj<span className="text-[#e05a00]">.AI</span>
                  </span>
                </div>
              </div>

              <h2 className={`text-2xl lg:text-3xl font-extrabold ${isDark ? 'text-white' : 'text-[#1c1c1c]'} tracking-tight`}>
                Hoş Geldiniz
              </h2>
              <p className="text-slate-400 text-xs mt-1 font-medium">
                Hesabınıza giriş yaparak devam edin
              </p>
            </div>

            {/* Form */}
            <Form
              layout="vertical"
              onFinish={onFinish}
              requiredMark={false}
              initialValues={{
                username: 'tahsin@sovtaj.ai',
                password: 'tahsin.otopert'
              }}
              className="space-y-4"
            >
              <Form.Item
                label={<span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>E-posta</span>}
                name="username"
                rules={[{ required: true, message: 'Lütfen e-posta adresinizi girin' }]}
                className={`mb-3 ${isDark ? 'custom-ant-input-dark' : 'custom-ant-input'}`}
              >
                <Input 
                  prefix={<UserOutlined className="text-slate-400 mr-2" />} 
                  placeholder="tahsin@sovtaj.ai" 
                  size="large"
                />
              </Form.Item>

              <Form.Item
                label={<span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Şifre</span>}
                name="password"
                rules={[{ required: true, message: 'Lütfen şifrenizi girin' }]}
                className={`mb-4 ${isDark ? 'custom-ant-input-dark' : 'custom-ant-input'}`}
              >
                <Input.Password 
                  prefix={<LockOutlined className="text-slate-400 mr-2" />} 
                  placeholder="tahsin.otopert" 
                  size="large"
                />
              </Form.Item>

              <Form.Item className="mb-2">
                <Button 
                  type="primary" 
                  htmlType="submit"
                  loading={loading}
                  block
                  style={{
                    height: '50px',
                    borderRadius: '12px',
                    backgroundColor: '#e05a00',
                    borderColor: '#e05a00',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    boxShadow: '0 8px 20px -4px rgba(224, 90, 0, 0.45)'
                  }}
                  className="hover:!bg-[#c94f00] flex items-center justify-center gap-2"
                >
                  <span>Giriş Yap</span>
                  <ArrowRightOutlined />
                </Button>
              </Form.Item>
            </Form>

            {/* Quick Demo Login & Default Credentials Info */}
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-center space-y-3">
              <div className={`p-3 rounded-xl border text-xs text-left ${isDark ? 'bg-slate-800/60 border-slate-700 text-slate-300' : 'bg-orange-50/80 border-orange-200/80 text-slate-700'}`}>
                <div className="font-bold text-orange-600 dark:text-orange-400 mb-1 flex items-center gap-1.5">
                  ⚡ Varsayılan Giriş Bilgileri
                </div>
                <div className="font-mono text-xs space-y-0.5 opacity-90">
                  <div><span className="font-semibold text-slate-500 dark:text-slate-400 font-sans">email:</span> tahsin@sovtaj.ai</div>
                  <div><span className="font-semibold text-slate-500 dark:text-slate-400 font-sans">şifre:</span> tahsin.otopert</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onFinish({ username: 'tahsin@sovtaj.ai', password: 'tahsin.otopert' })}
                className="text-xs font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400 hover:underline"
              >
                ⚡ Hızlı Demo Girişi Yap (Tıklayın)
              </button>
            </div>

          </div>

          {/* Footer Note */}
          <div className="text-center text-xs text-slate-400 font-medium relative z-10">
            © 2026 Sovtaj.AI — Tüm Hakları Saklıdır
          </div>

        </div>

      </div>
    </ConfigProvider>
  );
}
