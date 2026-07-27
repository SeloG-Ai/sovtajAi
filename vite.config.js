import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dbFilePath = path.resolve(__dirname, 'src/data/vehicleDatabase.json')

function localApiPlugin() {
  const photosDir = path.resolve(__dirname, 'public/photos');
  
  return {
    name: 'local-api-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Handle CORS preflight
        if (req.method === 'OPTIONS') {
          res.statusCode = 200;
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
          res.end();
          return;
        }

        // GET endpoint to return current database contents
        if (req.url === '/api/import-vehicle' && req.method === 'GET') {
          try {
            const content = fs.readFileSync(dbFilePath, 'utf-8');
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.end(content);
          } catch (e) {
            res.statusCode = 500;
            res.end(JSON.stringify({ success: false, error: e.message }));
          }
          return;
        }

        // POST: Save photo as raw binary — no encoding, just raw bytes to file
        if (req.url?.startsWith('/api/save-photo-binary') && req.method === 'POST') {
          const urlObj = new URL(req.url, 'http://localhost');
          const dosyaNo = urlObj.searchParams.get('dosyaNo') || 'unknown';
          const filename = urlObj.searchParams.get('filename') || `photo-${Date.now()}.jpg`;
          
          const dir = path.join(photosDir, dosyaNo);
          if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
          
          const chunks = [];
          req.on('data', chunk => chunks.push(chunk));
          req.on('end', () => {
            try {
              const buffer = Buffer.concat(chunks);
              const filePath = path.join(dir, filename);
              fs.writeFileSync(filePath, buffer);
              
              const localUrl = `/photos/${dosyaNo}/${filename}`;
              console.log(`📷 Saved: ${localUrl} (${(buffer.length / 1024).toFixed(0)}KB)`);
              
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.end(JSON.stringify({ success: true, localUrl }));
            } catch (e) {
              res.statusCode = 400;
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.end(JSON.stringify({ success: false, error: e.message }));
            }
          });
          return;
        }


        // POST endpoint for Chrome Extension: writes directly to src/data/vehicleDatabase.json file
        if (req.url === '/api/import-vehicle' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk.toString(); });
          req.on('end', async () => {
            try {
              const vehicleData = JSON.parse(body);
              const photoCount = vehicleData.photos?.length || 0;
              const tagCount = vehicleData.tagCounts ? Object.keys(vehicleData.tagCounts).length : 0;
              console.log(`✅ [PERT API v2] Veri alındı: ${vehicleData.ihaleNo || vehicleData.plaka} | ${photoCount} fotoğraf | ${tagCount} etiket`);

              // --- DOWNLOAD PHOTOS FROM PUBLIC URLs ---
              const dosyaNo = String(vehicleData.dosyaNo || vehicleData.ihaleNo || Date.now()).replace(/^#/, '');
              
              if (vehicleData.photos && vehicleData.photos.length > 0) {
                const photoDir = path.join(photosDir, dosyaNo);
                if (!fs.existsSync(photoDir)) fs.mkdirSync(photoDir, { recursive: true });

                let downloaded = 0;
                for (const photo of vehicleData.photos) {
                  if (!photo.url || !photo.url.startsWith('http')) continue;
                  try {
                    const ext = photo.url.split('.').pop().split('?')[0] || 'jpg';
                    const filename = `${photo.id}.${ext}`;
                    const filePath = path.join(photoDir, filename);
                    
                    // Skip if already downloaded
                    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1000) {
                      photo.url = `/photos/${dosyaNo}/${filename}`;
                      downloaded++;
                      continue;
                    }

                    const resp = await fetch(photo.url);
                    if (resp.ok) {
                      const buffer = Buffer.from(await resp.arrayBuffer());
                      fs.writeFileSync(filePath, buffer);
                      photo.url = `/photos/${dosyaNo}/${filename}`;
                      downloaded++;
                    }
                  } catch (e) {
                    console.warn(`  ⚠️ Photo ${photo.id}: ${e.message}`);
                  }
                }
                console.log(`📷 ${downloaded}/${vehicleData.photos.length} fotoğraf indirildi → public/photos/${dosyaNo}/`);

                // Update photosByTag with new local URLs
                if (vehicleData.photosByTag) {
                  const newByTag = {};
                  vehicleData.photos.forEach(p => {
                    if (!newByTag[p.tag]) newByTag[p.tag] = [];
                    newByTag[p.tag].push(p);
                  });
                  vehicleData.photosByTag = newByTag;
                }
              }

              // --- SAVE TO DB ---
              let currentDb = [];
              if (fs.existsSync(dbFilePath)) {
                try { currentDb = JSON.parse(fs.readFileSync(dbFilePath, 'utf-8')); } catch (e) { currentDb = []; }
              }

              const targetDosya = String(vehicleData.dosyaNo || vehicleData.ihaleNo || '').replace(/^#/, '').trim();
              const existingIdx = currentDb.findIndex(v => {
                const vDosya = String(v.dosyaNo || v.id || '').replace(/^#/, '').trim();
                const vIhale = String(v.ihaleNo || '').replace(/^#/, '').trim();
                return Boolean(targetDosya && (vDosya === targetDosya || vIhale === targetDosya));
              });

              if (existingIdx >= 0) {
                currentDb[existingIdx] = { ...currentDb[existingIdx], ...vehicleData };
              } else {
                currentDb.unshift(vehicleData);
              }

              fs.writeFileSync(dbFilePath, JSON.stringify(currentDb, null, 2), 'utf-8');

              const updatedVehicle = currentDb[existingIdx >= 0 ? existingIdx : 0];
              console.log(`✅ [PERT API] Araç kaydedildi/güncellendi: #${updatedVehicle.dosyaNo || targetDosya}`);
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.end(JSON.stringify({ success: true, message: 'Veri kaydedildi.', vehicle: updatedVehicle, count: currentDb.length }));
            } catch (e) {
              res.statusCode = 400;
              res.end(JSON.stringify({ success: false, error: e.message }));
            }
          });
          return;
        }

        // POST endpoint to delete photo permanently from DB and disk
        if (req.url === '/api/delete-photo' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk.toString(); });
          req.on('end', () => {
            try {
              const { dosyaNo, photoId, photoUrl } = JSON.parse(body);
              console.log(`🗑️ [PERT API] Fotoğraf silme isteği: #${dosyaNo} | Photo ID: ${photoId} | URL: ${photoUrl}`);

              if (!fs.existsSync(dbFilePath)) {
                res.statusCode = 404;
                res.end(JSON.stringify({ success: false, error: 'Database file not found' }));
                return;
              }

              const currentDb = JSON.parse(fs.readFileSync(dbFilePath, 'utf-8'));
              const targetDosya = String(dosyaNo).replace(/^#/, '');
              const vehicleIdx = currentDb.findIndex(v => String(v.dosyaNo) === targetDosya || String(v.ihaleNo) === `#${targetDosya}`);

              if (vehicleIdx < 0) {
                res.statusCode = 404;
                res.end(JSON.stringify({ success: false, error: 'Vehicle not found' }));
                return;
              }

              const vehicle = currentDb[vehicleIdx];
              
              // Remove photo by id or url match
              const initialCount = vehicle.photos ? vehicle.photos.length : 0;
              vehicle.photos = (vehicle.photos || []).filter(p => {
                if (photoId && p.id === photoId) return false;
                if (photoUrl && p.url === photoUrl) return false;
                return true;
              });

              vehicle.photosCount = vehicle.photos.length;

              // Re-build photosByTag
              const newPhotosByTag = {};
              const newTagCounts = {};
              vehicle.photos.forEach(p => {
                newTagCounts[p.tag] = (newTagCounts[p.tag] || 0) + 1;
                if (!newPhotosByTag[p.tag]) newPhotosByTag[p.tag] = [];
                newPhotosByTag[p.tag].push(p);
              });
              vehicle.photosByTag = newPhotosByTag;
              vehicle.tagCounts = newTagCounts;

              currentDb[vehicleIdx] = vehicle;
              fs.writeFileSync(dbFilePath, JSON.stringify(currentDb, null, 2), 'utf-8');

              // Remove physical photo file if it exists locally
              if (photoUrl && photoUrl.startsWith('/photos/')) {
                const diskPath = path.join(photosDir, photoUrl.replace('/photos/', ''));
                if (fs.existsSync(diskPath)) {
                  try { fs.unlinkSync(diskPath); } catch (e) {}
                }
              }

              console.log(`✅ [PERT API] Fotoğraf silindi. Kalan fotoğraf: ${vehicle.photosCount}/${initialCount}`);

              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.end(JSON.stringify({ success: true, vehicle, photosCount: vehicle.photosCount }));
            } catch (e) {
              res.statusCode = 400;
              res.end(JSON.stringify({ success: false, error: e.message }));
            }
          });
          return;
        }

        // POST/GET endpoint to save and serve vehicle brands list
        if (req.url === '/api/save-brands' || req.url === '/api/brands') {
          const brandsFilePath = path.join(__dirname, 'src', 'data', 'vehicleBrands.json');
          
          if (req.method === 'GET') {
            let brands = [];
            if (fs.existsSync(brandsFilePath)) {
              try { brands = JSON.parse(fs.readFileSync(brandsFilePath, 'utf-8')); } catch (e) {}
            }
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.end(JSON.stringify({ success: true, count: brands.length, brands }));
            return;
          }

          if (req.method === 'POST') {
            let body = '';
            req.on('data', chunk => { body += chunk.toString(); });
            req.on('end', () => {
              try {
                const payload = JSON.parse(body);
                const rawList = payload.Data || payload.brands || payload.data || (Array.isArray(payload) ? payload : []);
                
                const brands = rawList.map(item => {
                  if (typeof item === 'string') return { id: item, title: item };
                  return {
                    id: item.ID || item.id || item.Id || item.Value || item.value,
                    title: item.Title || item.title || item.Name || item.name || item.Text || item.text
                  };
                }).filter(b => b.title);

                fs.writeFileSync(brandsFilePath, JSON.stringify(brands, null, 2), 'utf-8');
                console.log(`🚗 [PERT API] ${brands.length} adet araç markası kaydedildi → src/data/vehicleBrands.json`);

                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.setHeader('Access-Control-Allow-Origin', '*');
                res.end(JSON.stringify({ success: true, count: brands.length, brands }));
              } catch (e) {
                res.statusCode = 400;
                res.end(JSON.stringify({ success: false, error: e.message }));
              }
            });
            return;
          }
        // POST/GET endpoint to save and serve vehicle types list
        if (req.url === '/api/save-vehicle-types' || req.url === '/api/vehicle-types') {
          const typesFilePath = path.join(__dirname, 'src', 'data', 'vehicleTypes.json');
          
          if (req.method === 'GET') {
            let types = [];
            if (fs.existsSync(typesFilePath)) {
              try { types = JSON.parse(fs.readFileSync(typesFilePath, 'utf-8')); } catch (e) {}
            }
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.end(JSON.stringify({ success: true, count: types.length, types }));
            return;
          }

          if (req.method === 'POST') {
            let body = '';
            req.on('data', chunk => { body += chunk.toString(); });
            req.on('end', () => {
              try {
                const payload = JSON.parse(body);
                const rawList = payload.Data || payload.types || payload.data || (Array.isArray(payload) ? payload : []);
                
                const types = rawList.map(item => {
                  if (typeof item === 'string') return { id: item, name: item };
                  return {
                    id: item.ID || item.id || item.Id || item.Value || item.value,
                    name: item.Name || item.name || item.Title || item.title || item.Text || item.text
                  };
                }).filter(t => t.name);

                fs.writeFileSync(typesFilePath, JSON.stringify(types, null, 2), 'utf-8');
                console.log(`🚛 [PERT API] ${types.length} adet araç tipi kaydedildi → src/data/vehicleTypes.json`);

                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.setHeader('Access-Control-Allow-Origin', '*');
                res.end(JSON.stringify({ success: true, count: types.length, types }));
              } catch (e) {
                res.statusCode = 400;
                res.end(JSON.stringify({ success: false, error: e.message }));
              }
            });
            return;
          }
        }

        next();
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    localApiPlugin()
  ],
})
