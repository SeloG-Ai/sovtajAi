import React from 'react';
import { 
  ArrowLeftOutlined, 
  SearchOutlined, 
  CalendarOutlined, 
  DownOutlined 
} from '@ant-design/icons';
import { Input } from 'antd';

export default function VehicleSubheader({ 
  subheaderData, 
  searchQuery, 
  setSearchQuery, 
  onBack 
}) {
  return (
    <div className="bg-white px-4 py-5 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between gap-4">
      {/* LEFT SIDE: DOSYA NO & VEHICLE TITLE & DETAILS */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="px-3.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 font-mono font-black text-sm border border-blue-200/80 shadow-2xs">
          {subheaderData.dosyaNo}
        </div>
        <div>
          <h1 className="text-base font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            {subheaderData.title}
          </h1>
          <p className="text-xs text-slate-400 font-normal mt-0.5 flex items-center gap-1.5 flex-wrap">
            <span>({subheaderData.plakaInfo})</span>
            <span>•</span>
            <span>{subheaderData.hasarInfo}</span>
            <span>•</span>
            <span>{subheaderData.policeInfo}</span>
            <span>•</span>
            <span>{subheaderData.belgeInfo}</span>
          </p>
        </div>
      </div>

      {/* RIGHT SIDE: CONTROLS */}
      <div className="flex items-center gap-2">
        <button 
          onClick={onBack}
          className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200/80 hover:bg-slate-200/80 flex items-center justify-center text-slate-600 transition-colors cursor-pointer text-xs"
          title="Geri Dön"
        >
          <ArrowLeftOutlined />
        </button>

        <div className="w-52 custom-ant-input">
          <Input 
            prefix={<SearchOutlined className="text-slate-400 text-xs" />}
            placeholder="Dosya içinde ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-xl text-xs py-1.5 !bg-slate-100 !border-slate-200/80"
            allowClear
          />
        </div>
      </div>
    </div>
  );
}
