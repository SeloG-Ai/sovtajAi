import React, { useState } from 'react';
import { EyeOutlined, CloseOutlined, DeleteOutlined } from '@ant-design/icons';
import { Modal } from 'antd';
import PhotoLightboxModal from './PhotoLightboxModal';

export default function VehiclePhotosTab({ tagPills, activeTagPill, setActiveTagPill, filteredPhotos, onDeletePhoto }) {
  const [previewPhoto, setPreviewPhoto] = useState(null);

  return (
    <div className="space-y-4">
      {/* DYNAMIC TAG FILTER PILLS BAR */}
      <div className="relative rounded-2xl border border-slate-200/50 bg-white/90 dark:bg-slate-900/70 p-6 backdrop-blur-xl dark:border-white/10 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl overflow-hidden py-3 px-4">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-white/40 to-transparent opacity-50 dark:from-white/5"></div>
        <div className="flex-1 flex gap-2 overflow-x-auto scrollbar-hide scrollbar-none">
          {tagPills.map((pill) => {
            const isActive = activeTagPill === pill.label;
            return (
              <button
                key={pill.label}
                onClick={() => setActiveTagPill(pill.label)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {pill.label === 'TÜMÜ' && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-image w-4 h-4" aria-hidden="true">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>
                  </svg>
                )}
                <span>{pill.label === 'TÜMÜ' ? `Tümü (${pill.count})` : pill.label}</span>
                {pill.label !== 'TÜMÜ' && (
                  <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                    isActive ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}>
                    {pill.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5-COLUMN AI PHOTO GALLERY GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
        {filteredPhotos.map((photo) => (
          <div 
            key={photo.id}
            onClick={() => setPreviewPhoto(photo)}
            className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/90 shadow-2xs hover:shadow-lg transition-all duration-300 cursor-pointer aspect-[4/3]"
          >
            <img 
              src={photo.url} 
              alt={photo.tag} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 opacity-80 group-hover:opacity-90 transition-opacity pointer-events-none" />

            {/* AI TAG BADGES OVERLAY (TOP-LEFT - UP TO 3 TAGS WITH SCORE > 70%) */}
            {(() => {
              const getScoreVal = (scoreStr) => {
                if (!scoreStr) return 95;
                const num = parseInt(String(scoreStr).replace(/[^0-9]/g, ''), 10);
                return isNaN(num) ? 95 : num;
              };
              const over70 = (photo.tags && photo.tags.length > 0)
                ? photo.tags.filter(t => getScoreVal(t.score) >= 70).slice(0, 3)
                : [];
              const validTags = over70.length > 0 
                ? over70 
                : (photo.tags && photo.tags.length > 0 ? [photo.tags[0]] : [{ name: photo.tag || 'Önden Hasar', score: '%95' }]);

              return (
                <div className="absolute top-2 left-2 z-10 pointer-events-none max-w-[80%] flex flex-col gap-1">
                  {validTags.map((t, idx) => (
                    <div 
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-slate-900/90 backdrop-blur-md border border-white/20 text-[10px] font-extrabold text-white tracking-wider flex items-center gap-1 shadow-sm uppercase leading-tight truncate w-fit"
                    >
                      <span className="text-white font-bold truncate">{t.name}</span>
                      {t.score && <span className="text-emerald-400 font-mono shrink-0">{t.score}</span>}
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* TOP-RIGHT DELETE BUTTON */}
            {onDeletePhoto && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDeletePhoto(photo);
                }}
                title="Fotoğrafı Tamamen Sil"
                className="absolute top-2 right-2 z-20 w-7 h-7 rounded-lg bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity shadow-md cursor-pointer border border-white/20"
              >
                <DeleteOutlined />
              </button>
            )}

            {/* HOVER QUICK ACTION */}
            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white text-xs">
                <EyeOutlined />
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredPhotos.length === 0 && (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs font-semibold">
          Seçilen etikete uygun görsel bulunamadı.
        </div>
      )}

      {/* LIGHTBOX PHOTO PREVIEW MODAL */}
      {previewPhoto && (
        <PhotoLightboxModal 
          photo={previewPhoto}
          photos={filteredPhotos}
          onClose={() => setPreviewPhoto(null)}
          onSelectPhoto={(p) => setPreviewPhoto(p)}
          onDeletePhoto={onDeletePhoto}
        />
      )}
    </div>
  );
}
