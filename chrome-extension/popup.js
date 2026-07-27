document.addEventListener('DOMContentLoaded', () => {
  const apiUrlInput = document.getElementById('apiUrl');
  const saveBtn = document.getElementById('saveBtn');
  const transferBtn = document.getElementById('popupTransferBtn');
  const downloadBtn = document.getElementById('popupDownloadBtn');
  const statusMsg = document.getElementById('statusMsg');
  const capturedInfo = document.getElementById('capturedInfo');

  function showStatus(text, isError = false) {
    statusMsg.textContent = text;
    statusMsg.className = `status ${isError ? 'error' : 'success'}`;
    statusMsg.style.display = 'block';
    setTimeout(() => {
      statusMsg.style.display = 'none';
    }, 4000);
  }

  // Load saved API URL
  chrome.storage.sync.get(['targetApiUrl'], (result) => {
    if (result.targetApiUrl) {
      apiUrlInput.value = result.targetApiUrl;
    }
  });

  // Check captured status from content script
  function refreshStatus() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || !tabs[0]) return;
      chrome.tabs.sendMessage(tabs[0].id, { action: 'GET_CAPTURED_STATUS' }, (response) => {
        if (chrome.runtime.lastError || !response) {
          if (capturedInfo) {
            capturedInfo.innerHTML = '<span style="color: #94a3b8;">⏳ Sayfa yükleniyor veya eklenti henüz aktif değil...</span>';
          }
          return;
        }
        
        if (response.count > 0 && response.lastVehicle) {
          if (capturedInfo) {
            capturedInfo.innerHTML = `
              <div style="color: #34d399; font-weight: 700;">✅ ${response.count} Araç Yakalandı</div>
              <div style="color: #f8fafc; font-size: 11px; margin-top: 4px;">
                Son: <strong>#${response.lastVehicle.dosyaNo}</strong> • 
                <strong>${response.lastVehicle.plaka}</strong> • 
                ${response.lastVehicle.photosCount} Fotoğraf
              </div>
            `;
          }
          transferBtn.disabled = false;
          downloadBtn.disabled = false;
        } else {
          if (capturedInfo) {
            capturedInfo.innerHTML = '<span style="color: #fbbf24;">🔍 API response bekleniyor... Bir ihale detay sayfası açın.</span>';
          }
        }
      });
    });
  }

  refreshStatus();

  // Save API URL
  saveBtn.addEventListener('click', () => {
    const url = apiUrlInput.value.trim();
    chrome.storage.sync.set({ targetApiUrl: url }, () => {
      showStatus('✅ API URL Kaydedildi!');
    });
  });

  // Transfer button
  transferBtn.addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || !tabs[0]) return;
      
      chrome.tabs.sendMessage(tabs[0].id, { action: 'TRIGGER_TRANSFER_FROM_POPUP' }, (response) => {
        if (chrome.runtime.lastError) {
          showStatus('⚠️ Content script bağlantısı yok. Sayfayı yenileyin.', true);
          return;
        }
        if (response && response.success) {
          showStatus(`✅ ${response.vehicle?.plaka || 'Araç'} aktarıldı! (${response.vehicle?.photosCount || 0} Fotoğraf)`);
        } else {
          showStatus(response?.error || '❌ Aktarım başarısız.', true);
        }
      });
    });
  });

  // Download button
  downloadBtn.addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'DOWNLOAD_VEHICLE_PHOTOS' }, () => {
          showStatus('📥 Fotoğraf indirmesi başlatıldı!');
        });
      }
    });
  });

});
