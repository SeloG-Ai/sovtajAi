import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { 
  TagOutlined, 
  CloseOutlined, 
  LeftOutlined, 
  RightOutlined, 
  UndoOutlined, 
  RedoOutlined, 
  ZoomInOutlined,
  ZoomOutOutlined,
  ExpandOutlined, 
  DeleteOutlined 
} from '@ant-design/icons';

export default function PhotoLightboxModal({ 
  photo, 
  photos = [], 
  onClose, 
  onSelectPhoto, 
  onDeletePhoto 
}) {
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);

  // Reset rotation and zoom when photo changes
  useEffect(() => {
    setRotation(0);
    setZoom(1);
  }, [photo?.id, photo?.url]);

  if (!photo) return null;

  // Find index in photos array
  const currentIndex = photos.findIndex(p => (p.id && p.id === photo.id) || p.url === photo.url);

  const handlePrev = useCallback(() => {
    if (photos.length === 0 || currentIndex === -1) return;
    const prevIdx = (currentIndex - 1 + photos.length) % photos.length;
    if (onSelectPhoto) onSelectPhoto(photos[prevIdx]);
  }, [currentIndex, photos, onSelectPhoto]);

  const handleNext = useCallback(() => {
    if (photos.length === 0 || currentIndex === -1) return;
    const nextIdx = (currentIndex + 1) % photos.length;
    if (onSelectPhoto) onSelectPhoto(photos[nextIdx]);
  }, [currentIndex, photos, onSelectPhoto]);

  // Keyboard Event Listeners for Arrow keys & Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, handlePrev, handleNext]);

  // Rotate & Zoom image handlers
  const handleRotateLeft = () => setRotation(r => r - 90);
  const handleRotateRight = () => setRotation(r => r + 90);
  const handleZoomIn = () => setZoom(z => Math.min(parseFloat((z + 0.25).toFixed(2)), 3.5));
  const handleZoomOut = () => setZoom(z => Math.max(parseFloat((z - 0.25).toFixed(2)), 0.5));

  // Tags processing (Display up to 2 AI tags max)
  let tagList = [];
  if (Array.isArray(photo.tags) && photo.tags.length > 0) {
    tagList = photo.tags.slice(0, 2);
  } else if (photo.tag) {
    tagList = [{ name: photo.tag, score: photo.score || '%95' }];
  } else {
    tagList = [{ name: 'Genel Görsel', score: '%90' }];
  }

  return createPortal(
    <div className="fixed inset-0 z-[99999999] bg-black/95 backdrop-blur-md flex flex-col justify-between p-6 select-none animate-fadeIn">
      
      {/* ABSOLUTE FIXED TOP-RIGHT CLOSE X BUTTON */}
      <button 
        onClick={onClose}
        title="Kapat (Esc)"
        className="absolute top-6 right-6 z-50 w-11 h-11 rounded-full bg-black/50 hover:bg-white/20 text-white flex items-center justify-center text-xl cursor-pointer transition-all shadow-2xl border border-white/40 hover:scale-105 active:scale-95"
      >
        <CloseOutlined />
      </button>

      {/* TOP BAR: TAGS ON LEFT */}
      <div className="w-full flex items-center justify-between z-20 shrink-0 pr-16">
        
        {/* LEFT AI TAGS PILLS WITH PRICE TAG ICON */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-8 h-8 rounded-lg bg-slate-900 border border-white/30 text-slate-300 flex items-center justify-center text-sm shadow-sm">
            <TagOutlined className="rotate-90" />
          </div>

          {tagList.map((t, idx) => {
            const tagName = typeof t === 'object' ? (t.name || t.tag || 'Etiket') : String(t);
            const rawScore = typeof t === 'object' ? (t.score || t.confidence || '%90') : '%90';
            const displayScore = typeof rawScore === 'number' 
              ? (rawScore > 1 ? `%${Math.round(rawScore)}` : `%${Math.round(rawScore * 100)}`) 
              : String(rawScore).includes('%') ? rawScore : `%${rawScore}`;

            return (
              <div 
                key={idx}
                className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/40 text-white font-medium text-xs flex items-center gap-2 shadow-sm"
              >
                <span>{tagName}</span>
                <span className="px-1.5 py-0.5 rounded text-[11px] font-bold bg-emerald-600/90 text-white">
                  {displayScore}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* CENTER IMAGE & NAVIGATION ARROWS */}
      <div className="relative flex-1 w-full flex items-center justify-between px-2 my-4 overflow-hidden">
        
        {/* PREVIOUS PHOTO ARROW */}
        {photos.length > 1 && (
          <button 
            onClick={handlePrev}
            className="z-20 w-12 h-12 rounded-full bg-black/50 hover:bg-white/20 border border-white/40 text-white flex items-center justify-center text-lg cursor-pointer transition-all shadow-2xl hover:scale-110 active:scale-95"
          >
            <LeftOutlined />
          </button>
        )}

        {/* MAIN PHOTO DISPLAY */}
        <div className="flex-1 h-full flex items-center justify-center p-0 overflow-hidden">
          <img 
            src={photo.url} 
            alt={photo.tag || 'Fotoğraf'} 
            style={{ transform: `rotate(${rotation}deg) scale(${zoom})` }}
            className="max-h-[82vh] max-w-[88vw] w-auto h-auto object-contain rounded-none shadow-2xl transition-transform duration-300 pointer-events-auto"
          />
        </div>

        {/* NEXT PHOTO ARROW */}
        {photos.length > 1 && (
          <button 
            onClick={handleNext}
            className="z-20 w-12 h-12 rounded-full bg-black/50 hover:bg-white/20 border border-white/40 text-white flex items-center justify-center text-lg cursor-pointer transition-all shadow-2xl hover:scale-110 active:scale-95"
          >
            <RightOutlined />
          </button>
        )}
      </div>

      {/* BOTTOM FLOATING ACTION TOOLBAR (TRANSPARENT BG, SPACED ICONS WITH 1PX WHITE BORDER) */}
      <div className="w-full flex items-center justify-center z-20 shrink-0">
        <div className="bg-transparent flex items-center gap-4 sm:gap-5">
          
          {/* ZOOM IN */}
          <button 
            onClick={handleZoomIn}
            title="Büyüt (+)"
            className="w-11 h-11 rounded-xl bg-black/50 hover:bg-white/20 text-white flex items-center justify-center text-lg cursor-pointer transition-all border border-white/40 shadow-lg hover:scale-105 active:scale-95"
          >
            <ZoomInOutlined />
          </button>

          {/* ZOOM OUT */}
          <button 
            onClick={handleZoomOut}
            title="Küçült (-)"
            className="w-11 h-11 rounded-xl bg-black/50 hover:bg-white/20 text-white flex items-center justify-center text-lg cursor-pointer transition-all border border-white/40 shadow-lg hover:scale-105 active:scale-95"
          >
            <ZoomOutOutlined />
          </button>

          <div className="w-px h-6 bg-white/30 my-auto" />

          {/* ROTATE LEFT */}
          <button 
            onClick={handleRotateLeft}
            title="Sola Döndür"
            className="w-11 h-11 rounded-xl bg-black/50 hover:bg-white/20 text-white flex items-center justify-center text-lg cursor-pointer transition-all border border-white/40 shadow-lg hover:scale-105 active:scale-95"
          >
            <UndoOutlined />
          </button>

          {/* ROTATE RIGHT */}
          <button 
            onClick={handleRotateRight}
            title="Sağa Döndür"
            className="w-11 h-11 rounded-xl bg-black/50 hover:bg-white/20 text-white flex items-center justify-center text-lg cursor-pointer transition-all border border-white/40 shadow-lg hover:scale-105 active:scale-95"
          >
            <RedoOutlined />
          </button>

          <div className="w-px h-6 bg-white/30 my-auto" />

          {/* EXPAND / FULLSCREEN */}
          <button 
            onClick={() => window.open(photo.url, '_blank')}
            title="Tam Boyut Aç"
            className="w-11 h-11 rounded-xl bg-black/50 hover:bg-white/20 text-white flex items-center justify-center text-lg cursor-pointer transition-all border border-white/40 shadow-lg hover:scale-105 active:scale-95"
          >
            <ExpandOutlined />
          </button>

          {onDeletePhoto && (
            <>
              <div className="w-px h-6 bg-white/30 my-auto" />
              
              {/* DELETE BUTTON */}
              <button 
                onClick={() => {
                  onDeletePhoto(photo);
                  onClose();
                }}
                title="Fotoğrafı Sil"
                className="w-11 h-11 rounded-xl bg-red-950/60 hover:bg-red-800/80 text-red-300 flex items-center justify-center text-lg cursor-pointer transition-all border border-red-500/60 shadow-lg hover:scale-105 active:scale-95"
              >
                <DeleteOutlined />
              </button>
            </>
          )}

        </div>
      </div>

    </div>,
    document.body
  );
}
