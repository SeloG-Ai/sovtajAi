import React, { useState } from 'react';
import { 
  DownloadOutlined, 
  SortAscendingOutlined, 
  AppstoreOutlined, 
  DeleteOutlined, 
  CheckOutlined, 
  RightOutlined, 
  DownOutlined,
  EyeOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { Modal, message } from 'antd';
import PhotoLightboxModal from './PhotoLightboxModal';

export default function VehicleGaleriTab({ rawPhotos, vehicle, onUpdateVehicle, onDeletePhoto }) {
  const [isOtherDocsOpen, setIsOtherDocsOpen] = useState(true);
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [toastNotice, setToastNotice] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  // Initialize and keep items list in state
  const initialPhotos = (rawPhotos && rawPhotos.length > 0) ? rawPhotos : Array.from({ length: 70 }, (_, i) => ({
    id: `galeri-${i + 1}`,
    number: i + 1,
    url: [
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=800&auto=format&fit=crop&q=80'
    ][i % 9]
  }));

  const [galleryItems, setGalleryItems] = useState(initialPhotos);

  React.useEffect(() => {
    if (rawPhotos && rawPhotos.length > 0) {
      setGalleryItems(rawPhotos);
    }
  }, [rawPhotos]);

  const showToast = (text, type = 'success') => {
    setToastNotice({ text, type });
    setTimeout(() => setToastNotice(null), 3500);
  };

  // Drag and drop handlers
  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    const sourceIndexStr = e.dataTransfer.getData('text/plain');
    const sourceIndex = sourceIndexStr !== '' ? parseInt(sourceIndexStr, 10) : draggedIndex;

    if (sourceIndex === null || sourceIndex === undefined || isNaN(sourceIndex) || sourceIndex === targetIndex) {
      handleDragEnd();
      return;
    }

    const updated = [...galleryItems];
    const [movedItem] = updated.splice(sourceIndex, 1);
    updated.splice(targetIndex, 0, movedItem);

    // Resequence numbers
    const resequenced = updated.map((item, idx) => ({
      ...item,
      number: idx + 1
    }));

    setGalleryItems(resequenced);
    handleDragEnd();
    showToast('Fotoğraf sırası yer değiştirildi (Kaydetmek için "Galeriyi Onayla" butonuna basınız)');
  };

  const handleSaveGallery = async () => {
    setIsSaving(true);
    try {
      const v = vehicle || {};
      const dosyaNoText = v?.dosyaNo ? String(v.dosyaNo).replace(/^#/, '') : '';
      
      const payload = {
        dosyaNo: dosyaNoText,
        ihaleNo: `#${dosyaNoText}`,
        photos: galleryItems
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
        showToast('Galeri yeni sıralaması veritabanına başarıyla kaydedildi!');
      } else {
        showToast(data?.error || 'Kaydetme başarısız oldu.', 'error');
      }
    } catch (e) {
      console.error('Error saving gallery order:', e);
      showToast('Kaydetme sırasında bir hata oluştu.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Filter photos dynamically for "Diğer Belge" or "Gereksiz"
  const otherDocsPhotos = rawPhotos ? rawPhotos.filter(p => {
    const tagUpper = String(p.tag || '').toUpperCase();
    const catLower = String(p.category || '').toLowerCase();
    return tagUpper.includes('DİĞER BELGE') || tagUpper.includes('DIGER BELGE') || (tagUpper.includes('BELGE') && !tagUpper.includes('RUHSAT')) || catLower === 'belge';
  }) : [];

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

      {/* TOP CONTROL BANNER CARD */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Galeri Düzenleme</h2>
          <p className="text-sm text-slate-500 font-normal mt-0.5">Sürükleyerek fotoğrafların sıralamasını değiştirebilirsiniz.</p>
        </div>

        {/* RIGHT CONTROL ACTION BUTTONS */}
        <div className="flex items-center gap-2">
          <button 
            onClick={handleSaveGallery}
            disabled={isSaving}
            className="relative overflow-hidden group px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 disabled:from-blue-400 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all duration-300 ease-out hover:shadow-xl hover:shadow-blue-500/30 hover:scale-[1.02] flex items-center gap-2 text-sm cursor-pointer"
          >
            <CheckOutlined />
            <span>{isSaving ? 'Kaydediliyor...' : 'Galeriyi Onayla'}</span>
          </button>
        </div>
      </div>

      {/* 5-COLUMN NUMBERED PHOTO GALLERY GRID WITH DRAG & DROP */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
        {galleryItems.map((photo, idx) => {
          const isBeingDragged = draggedIndex === idx;
          const isTarget = dragOverIndex === idx;

          return (
            <div 
              key={photo.id || `photo-${idx}`}
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDragEnd={handleDragEnd}
              onDrop={(e) => handleDrop(e, idx)}
              onClick={() => setPreviewPhoto(photo)}
              className={`group relative rounded-xl overflow-hidden bg-slate-900 border transition-all duration-300 cursor-grab active:cursor-grabbing aspect-[4/3] ${
                isBeingDragged ? 'opacity-40 scale-95 border-amber-500 border-2' : ''
              } ${
                isTarget ? 'border-blue-500 border-2 ring-4 ring-blue-500/30 scale-[1.03]' : 'border-slate-200/90 shadow-2xs hover:shadow-lg'
              }`}
            >
              <img 
                src={photo.url} 
                alt={`Görsel ${photo.number || idx + 1}`} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 opacity-80 pointer-events-none" />

              {/* TOP-LEFT NUMBERED BADGE */}
              <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-white/20 text-[10px] font-extrabold font-mono text-white shadow-sm pointer-events-none">
                {photo.number || idx + 1}
              </div>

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

              {/* HOVER EYE ICON */}
              <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white text-xs">
                  <EyeOutlined />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* BOTTOM COLLAPSIBLE SECTION: DİĞER BELGELER / GEREKSİZ */}
      {otherDocsPhotos.length > 0 && (
        <div className="pt-4 space-y-4">
          <button 
            onClick={() => setIsOtherDocsOpen(!isOtherDocsOpen)}
            className="flex items-center gap-2 text-lg font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 cursor-pointer"
          >
            <div className="w-1.5 h-4 bg-indigo-600 rounded-full"></div>
            {isOtherDocsOpen ? <DownOutlined className="text-xs" /> : <RightOutlined className="text-xs" />}
            <span>Diğer Belgeler | Gereksiz ({otherDocsPhotos.length})</span>
          </button>

          {isOtherDocsOpen && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
              {otherDocsPhotos.map((doc, idx) => (
                <div 
                  key={doc.id || idx}
                  onClick={() => setPreviewPhoto(doc)}
                  className="group relative rounded-xl overflow-hidden bg-slate-200 border border-slate-300/80 shadow-2xs hover:shadow-md transition-all cursor-pointer aspect-[4/3] grayscale hover:grayscale-0"
                >
                  <img src={doc.url} alt="Diğer Belge" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-70 group-hover:opacity-100" />
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/85 text-[9px] font-extrabold text-white uppercase tracking-wider">
                    {doc.tag || 'DİĞER BELGE'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* LIGHTBOX MODAL */}
      {previewPhoto && (
        <PhotoLightboxModal 
          photo={previewPhoto}
          photos={galleryItems}
          onClose={() => setPreviewPhoto(null)}
          onSelectPhoto={(p) => setPreviewPhoto(p)}
          onDeletePhoto={onDeletePhoto}
        />
      )}

    </div>
  );
}
