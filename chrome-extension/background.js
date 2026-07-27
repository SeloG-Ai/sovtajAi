// Background Service Worker — PertBorsası v2.1

chrome.runtime.onInstalled.addListener(() => {
  console.log('[SW] PertBorsası v2.1 installed.');
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

  // 1. Post vehicle JSON data
  if (request.action === 'POST_VEHICLE_DATA') {
    fetch(request.apiUrl || 'http://localhost:5173/api/import-vehicle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request.payload)
    })
    .then(r => r.json())
    .then(data => sendResponse({ success: true, response: data }))
    .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }

  // 2. Download photos using chrome.downloads (HAS browser cookies!)
  if (request.action === 'DOWNLOAD_AND_SAVE_PHOTOS') {
    const { photos, dosyaNo } = request;
    console.log(`[SW] Downloading ${photos.length} photos for #${dosyaNo} via chrome.downloads...`);

    (async () => {
      const downloadedPaths = [];
      
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const ext = photo.url.split('.').pop().split('?')[0] || 'jpg';
        const filename = `pert_photos/${dosyaNo}/${photo.id}.${ext}`;
        
        try {
          const downloadId = await new Promise((resolve, reject) => {
            chrome.downloads.download({
              url: photo.url,
              filename: filename,
              conflictAction: 'overwrite',
              saveAs: false
            }, (id) => {
              if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
              } else {
                resolve(id);
              }
            });
          });

          // Wait for download to complete
          const finalPath = await new Promise((resolve, reject) => {
            const listener = (delta) => {
              if (delta.id !== downloadId) return;
              
              if (delta.state) {
                if (delta.state.current === 'complete') {
                  chrome.downloads.onChanged.removeListener(listener);
                  // Get the final file path
                  chrome.downloads.search({ id: downloadId }, (results) => {
                    if (results && results[0]) {
                      resolve(results[0].filename);
                    } else {
                      resolve(null);
                    }
                  });
                } else if (delta.state.current === 'interrupted') {
                  chrome.downloads.onChanged.removeListener(listener);
                  reject(new Error('Download interrupted'));
                }
              }
            };
            chrome.downloads.onChanged.addListener(listener);
            
            // Timeout after 30 seconds
            setTimeout(() => {
              chrome.downloads.onChanged.removeListener(listener);
              reject(new Error('Download timeout'));
            }, 30000);
          });

          if (finalPath) {
            downloadedPaths.push({
              photoId: photo.id,
              downloadPath: finalPath,
              filename: `${photo.id}.${ext}`
            });
          }

          if ((i + 1) % 5 === 0 || i === photos.length - 1) {
            console.log(`[SW] Download progress: ${i + 1}/${photos.length}`);
          }
        } catch (err) {
          console.warn(`[SW] Photo ${photo.id} download failed:`, err.message);
        }
      }

      console.log(`[SW] ✅ Downloaded ${downloadedPaths.length}/${photos.length} photos`);

      // Now tell Vite server to copy files from Downloads to public/photos/
      if (downloadedPaths.length > 0) {
        try {
          const copyResp = await fetch('http://localhost:5173/api/copy-downloaded-photos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dosyaNo, files: downloadedPaths })
          });
          const copyResult = await copyResp.json();
          sendResponse({ 
            success: true, 
            downloadedCount: downloadedPaths.length,
            copiedCount: copyResult.copiedCount || 0,
            localUrls: copyResult.localUrls || {}
          });
        } catch (err) {
          sendResponse({ 
            success: true, 
            downloadedCount: downloadedPaths.length,
            copiedCount: 0,
            error: 'Copy failed: ' + err.message
          });
        }
      } else {
        sendResponse({ success: false, error: 'No photos downloaded' });
      }
    })();

    return true;
  }
});
