const DB_NAME = 'forest_letter_music_db';
const STORE_NAME = 'tracks';
const CUSTOM_KEY = 'custom_uploaded_track';
const PREF_KEY = 'forest_letter_music_prefs_v2';

export type MusicSource = 'intertwine' | 'lullaby' | 'chimes' | 'custom' | 'url';

export interface StoredTrack {
  name: string;
  type: string;
  blob: Blob;
  updatedAt: number;
}

export interface MusicPreferences {
  source: MusicSource;
  customUrl: string;
  customUrlName: string;
  volume: number;
  loop: boolean;
}

const DEFAULT_PREFS: MusicPreferences = {
  source: 'intertwine',
  customUrl: '',
  customUrlName: 'Our Song',
  volume: 0.65,
  loop: true,
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveUploadedTrack(file: File): Promise<StoredTrack> {
  const track: StoredTrack = {
    name: file.name.replace(/\.[^/.]+$/, '') || 'Custom Song',
    type: file.type || 'audio/mpeg',
    blob: file,
    updatedAt: Date.now(),
  };
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(track, CUSTOM_KEY);
    tx.oncomplete = () => {
      db.close();
      resolve(track);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function loadUploadedTrack(): Promise<StoredTrack | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(CUSTOM_KEY);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as StoredTrack | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return null;
  }
}

export async function clearUploadedTrack(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(CUSTOM_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore cleanup errors
  }
}

export function loadMusicPrefs(): MusicPreferences {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<MusicPreferences>;
    return {
      source: parsed.source ?? DEFAULT_PREFS.source,
      customUrl: parsed.customUrl ?? DEFAULT_PREFS.customUrl,
      customUrlName: parsed.customUrlName ?? DEFAULT_PREFS.customUrlName,
      volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : DEFAULT_PREFS.volume,
      loop: typeof parsed.loop === 'boolean' ? parsed.loop : DEFAULT_PREFS.loop,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveMusicPrefs(prefs: MusicPreferences): void {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}
