// Fix photo URLs in vehicleDatabase.json — replace remote URLs with local paths
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'src/data/vehicleDatabase.json');
const photosDir = path.join(__dirname, 'public/photos');

const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));

let fixedCount = 0;

for (const vehicle of db) {
  const dosyaNo = String(vehicle.dosyaNo);
  const vehiclePhotosDir = path.join(photosDir, dosyaNo);
  
  if (!fs.existsSync(vehiclePhotosDir)) {
    console.log(`⚠️ No photos dir for dosya ${dosyaNo}`);
    continue;
  }
  
  const localFiles = fs.readdirSync(vehiclePhotosDir);
  console.log(`📁 Found ${localFiles.length} local photos for dosya ${dosyaNo}`);
  
  if (vehicle.photos && Array.isArray(vehicle.photos)) {
    for (const photo of vehicle.photos) {
      const expectedFile = `${photo.id}.jpg`;
      if (localFiles.includes(expectedFile)) {
        const oldUrl = photo.url;
        photo.url = `/photos/${dosyaNo}/${expectedFile}`;
        fixedCount++;
      }
    }
    
    // Also update photosByTag
    if (vehicle.photosByTag) {
      for (const tag in vehicle.photosByTag) {
        for (const photo of vehicle.photosByTag[tag]) {
          const expectedFile = `${photo.id}.jpg`;
          if (localFiles.includes(expectedFile)) {
            photo.url = `/photos/${dosyaNo}/${expectedFile}`;
          }
        }
      }
    }
  }
}

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
console.log(`\n✅ Fixed ${fixedCount} photo URLs to local paths.`);
