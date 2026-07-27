# 🚀 PertBorsası 5G - Chrome Eklentisi (Veri & Fotoğraf Aktarıcı)

Bu Chrome eklentisi (Manifest V3), **Pert Borsası 5G** canlı sisteminde gezinirken araç verilerini (Dosya No, Plaka, Marka/Model, Eksper, Notlar) ve tüm yüksek çözünürlüklü fotoğrafları tek tıkla yakalayıp API üzerinden kendi veritabanınıza / sisteminize aktarır.

---

### 📦 Chrome'a Nasıl Yüklenir? (1 Dakika)

1. **Google Chrome** tarayıcınızı açın.
2. Adres çubuğuna `chrome://extensions` yazıp **Enter**'a basın (veya *Ayarlar > Uzantılar* menüsüne gidin).
3. Sağ üst köşedeki **"Geliştirici Modu" (Developer Mode)** anahtarını **AÇIK** duruma getirin.
4. Sol üstte çıkan **"Paketlenmemiş Öğe Yükle" (Load Unpacked)** butonuna tıklayın.
5. Bilgisayarınızdaki bu projenin içindeki **`chrome-extension`** klasörünü seçin.
6. Eklenti simgesi Chrome araç çubuğunuza eklenecektir!

---

### ⚡ Canlı Sistemde Nasıl Kullanılır?

1. Canlı PertBorsası detay sayfasına (`https://...`) girin.
2. Ekranın sağ alt köşesinde otomatik olarak **"PertBorsası AI Aktarıcı"** yüzen paneli belirecektir.
3. **🚀 Sisteme Aktar (API POST)** butonuna tıkladığınızda:
   - Sayfadaki tüm yazılı veriler ve fotoğraf URL'leri otomatik paketlenir.
   - API Endpoint'inize (`http://localhost:5173/api/import-vehicle` veya istediğiniz sunucu adresine) POST edilir.
4. **📥 Fotoğrafları İndir** butonuna tıkladığınızda:
   - Araç fotoğrafları otomatik olarak `PertBorsasi_DOSYANO/` klasör adıyla bilgisayarınıza indirilir.

---

### ⚙️ Hedef API Adresini Değiştirme

Eklenti simgesine tıklayarak açılan pencereden verilerin aktarılacağı **API / Webhook URL** adresini istediğiniz zaman güncelleyebilirsiniz.
