import initialVehicles from '../data/vehicleDatabase.json';

const STORAGE_KEY = 'PERT_VEHICLES_DATABASE_V1';

/**
 * Standardizes raw incoming live data into our fixed JSON database schema
 */
export function normalizeVehicleSchema(raw) {
  if (!raw) return null;

  const id = String(raw.id || raw.dosyaNo || raw.ihaleNo || Date.now());
  const dosyaNo = String(raw.dosyaNo || raw.ihaleNo || id).replace(/^#/, '');

  return {
    id: id,
    dosyaNo: dosyaNo,
    ihaleNo: raw.ihaleNo ? (String(raw.ihaleNo).startsWith('#') ? raw.ihaleNo : `#${raw.ihaleNo}`) : `#${dosyaNo}`,
    markaModel: raw.markaModel || raw.title || raw.name || 'Belirtilmedi',
    plaka: raw.plaka || raw.plate || 'Belirtilmedi',
    ocrPlates: Array.isArray(raw.ocrPlates) ? raw.ocrPlates : [
      { text: raw.plaka || 'Belirtilmedi', score: '%99' }
    ],
    sigorta: raw.sigorta || raw.policeInfo || 'Belirtilmedi',
    kasko: raw.kasko || 'Belirtilmedi',
    ruhsatTuru: raw.ruhsatTuru || raw.belgeInfo || 'Belirtilmedi',
    vites: raw.vites || 'Otomatik',
    km: String(raw.km || '0'),
    sasiNo: raw.sasiNo || 'Belirtilmedi',
    yakit: raw.yakit || 'Benzin',
    eksper: raw.eksper || 'Belirtilmedi',
    eksperEmail: raw.eksperEmail || '',
    eksperTelefon: raw.eksperTelefon || '',
    servisAdi: raw.servisAdi || '',
    servisTipi: raw.servisTipi || '',
    il: raw.il || '',
    ilce: raw.ilce || '',
    adres: raw.adres || '',
    baslangicTarihi: raw.baslangicTarihi || new Date().toLocaleDateString('tr-TR') + ' 10:00',
    bitisTarihi: raw.bitisTarihi || new Date(Date.now() + 86400000 * 2).toLocaleDateString('tr-TR') + ' 15:00',
    aiDurumu: raw.aiDurumu || 'islemeBitti',
    aiDurumuText: raw.aiDurumuText || 'İşleme Bitti',
    photos: Array.isArray(raw.photos) ? raw.photos : []
  };
}

/**
 * Loads all vehicles from persistent store (localStorage fallback to vehicleDatabase.json)
 */
export function getStoredVehicles() {
  // Directly load from initialVehicles (vehicleDatabase.json) for live database sync
  const normalized = initialVehicles.map(normalizeVehicleSchema);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch (e) {}
  return normalized;
}

/**
 * Saves all vehicles to persistent store
 */
export function saveAllVehicles(vehicles) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles));
  } catch (e) {
    console.error('Error saving vehicles DB:', e);
  }
}

/**
 * Inserts or updates a single vehicle record into the JSON DB
 */
export function upsertVehicleInDb(rawVehicle) {
  const normalized = normalizeVehicleSchema(rawVehicle);
  if (!normalized) return null;

  const currentList = getStoredVehicles();
  const existingIdx = currentList.findIndex(v => v.id === normalized.id || v.dosyaNo === normalized.dosyaNo);

  let updatedList;
  if (existingIdx >= 0) {
    // Preserve existing photos if incoming vehicle has no new photos
    const existingVeh = currentList[existingIdx];
    if ((!normalized.photos || normalized.photos.length === 0) && existingVeh.photos && existingVeh.photos.length > 0) {
      normalized.photos = existingVeh.photos;
    }
    updatedList = [...currentList];
    updatedList[existingIdx] = { ...existingVeh, ...normalized };
  } else {
    updatedList = [normalized, ...currentList];
  }

  saveAllVehicles(updatedList);
  return { updatedList, vehicle: normalized };
}

/**
 * Deletes a photo permanently via API from vehicleDatabase.json and disk
 */
export async function deleteVehiclePhoto(dosyaNo, photoId, photoUrl) {
  try {
    const res = await fetch('/api/delete-photo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dosyaNo, photoId, photoUrl })
    });
    const data = await res.json();
    return data;
  } catch (e) {
    console.error('Error deleting photo:', e);
    return { success: false, error: e.message };
  }
}

