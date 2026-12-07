import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { CharacterStyle, PlayerInventory } from '../types/game';

export const STORAGE_STYLE_KEY = 'flipbar_style_v1';
export const STORAGE_SCORES_KEY = 'flipbar_level_scores_v1';
export const STORAGE_STARS_KEY = 'flipbar_level_stars_v1';
export const STORAGE_INVENTORY_KEY = 'flipbar_inventory_v1';
const BUNDLE_KEY = 'flipbar_save_bundle_b64_v1';
const LEGACY_BUNDLE_KEY = 'flipbar_save_bundle_v1';
const PUBLIC_B64_PATH = 'Flipbar/flipbar_save_v1.b64';
const DATA_B64_PATH = 'flipbar_save_v1.b64';
const LEGACY_DOCS_JSON_PATH = 'Flipbar/flipbar_save_v1.json';
const IDB_NAME = 'flipbar_persistent_db';
const IDB_STORE = 'saves';

export interface PersistedSaveBundle {
  version: number;
  updatedAt: number;
  style: Partial<CharacterStyle>;
  inventory: Partial<PlayerInventory>;
  bestScores: Record<string, number>;
  bestStars: Record<string, number>;
}

function safeParseJson<T>(raw: string | null | undefined): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function encodeBundleBase64(bundle: PersistedSaveBundle): string {
  const json = JSON.stringify(bundle);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeBundlePayload(raw: string | null | undefined): PersistedSaveBundle | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Support raw JSON as fallback
  if (trimmed.startsWith('{')) {
    return safeParseJson<PersistedSaveBundle>(trimmed);
  }

  // Decode UTF-8 safe Base64 string
  try {
    const binary = atob(trimmed);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return safeParseJson<PersistedSaveBundle>(json);
  } catch {
    return null;
  }
}

function openIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readFromIdb(): Promise<PersistedSaveBundle | null> {
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(BUNDLE_KEY);
      req.onsuccess = () => {
        const val = req.result;
        if (typeof val === 'string') {
          resolve(decodeBundlePayload(val));
          return;
        }
        resolve((val as PersistedSaveBundle) ?? null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeToIdb(b64: string): Promise<void> {
  const db = await openIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(b64, BUNDLE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function readFromLocalStorage(): PersistedSaveBundle | null {
  try {
    const b64Bundle = decodeBundlePayload(localStorage.getItem(BUNDLE_KEY));
    if (b64Bundle && typeof b64Bundle === 'object' && b64Bundle.inventory) {
      return b64Bundle;
    }

    const legacyDirect = safeParseJson<PersistedSaveBundle>(
      localStorage.getItem(LEGACY_BUNDLE_KEY)
    );
    if (legacyDirect && typeof legacyDirect === 'object' && legacyDirect.inventory) {
      return legacyDirect;
    }

    const style = safeParseJson<Partial<CharacterStyle>>(
      localStorage.getItem(STORAGE_STYLE_KEY) ?? localStorage.getItem('noomiclone_style_v1')
    );
    const inventory = safeParseJson<Partial<PlayerInventory>>(
      localStorage.getItem(STORAGE_INVENTORY_KEY)
    );
    const bestScores = safeParseJson<Record<string, number>>(
      localStorage.getItem(STORAGE_SCORES_KEY)
    );
    const bestStars = safeParseJson<Record<string, number>>(
      localStorage.getItem(STORAGE_STARS_KEY)
    );

    if (!style && !inventory && !bestScores && !bestStars) return null;

    return {
      version: 1,
      updatedAt: 1,
      style: style ?? {},
      inventory: inventory ?? {},
      bestScores: bestScores ?? {},
      bestStars: bestStars ?? {},
    };
  } catch {
    return null;
  }
}

function writeToLocalStorage(bundle: PersistedSaveBundle, b64: string): void {
  try {
    localStorage.setItem(BUNDLE_KEY, b64);
    localStorage.setItem(STORAGE_STYLE_KEY, JSON.stringify(bundle.style));
    localStorage.setItem(STORAGE_INVENTORY_KEY, JSON.stringify(bundle.inventory));
    localStorage.setItem(STORAGE_SCORES_KEY, JSON.stringify(bundle.bestScores));
    localStorage.setItem(STORAGE_STARS_KEY, JSON.stringify(bundle.bestStars));
  } catch {
    // Ignore storage quota errors
  }
}

let permissionsChecked = false;

async function ensurePublicStoragePermission(): Promise<void> {
  if (permissionsChecked || !Capacitor.isNativePlatform()) return;
  permissionsChecked = true;
  try {
    const status = await Filesystem.checkPermissions();
    if (status.publicStorage !== 'granted') {
      await Filesystem.requestPermissions();
    }
  } catch {
    // Some Android API levels handle scoped Documents automatically without prompt
  }
}

async function readFromCapacitor(): Promise<PersistedSaveBundle[]> {
  if (!Capacitor.isNativePlatform()) return [];
  await ensurePublicStoragePermission();
  const found: PersistedSaveBundle[] = [];

  for (const prefKey of [BUNDLE_KEY, LEGACY_BUNDLE_KEY]) {
    try {
      const pref = await Preferences.get({ key: prefKey });
      const parsed = decodeBundlePayload(pref.value);
      if (parsed) found.push(parsed);
    } catch {
      // Ignore unavailable native preferences
    }
  }

  for (const [directory, path] of [
    [Directory.Documents, PUBLIC_B64_PATH],
    [Directory.ExternalStorage, PUBLIC_B64_PATH],
    [Directory.Data, DATA_B64_PATH],
    [Directory.Documents, LEGACY_DOCS_JSON_PATH],
  ] as const) {
    try {
      const res = await Filesystem.readFile({
        path,
        directory,
        encoding: Encoding.UTF8,
      });
      if (typeof res.data === 'string') {
        const parsed = decodeBundlePayload(res.data);
        if (parsed) found.push(parsed);
      }
    } catch {
      // File may not exist yet or permission unavailable on this Android tier
    }
  }

  return found;
}

async function writeToCapacitor(b64: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await ensurePublicStoragePermission();

  try {
    await Preferences.set({ key: BUNDLE_KEY, value: b64 });
  } catch {
    // Ignore native preferences errors
  }

  // Write Base64 backup into shared phone storage (Documents + ExternalStorage) and app Data
  for (const [directory, path] of [
    [Directory.Documents, PUBLIC_B64_PATH],
    [Directory.ExternalStorage, PUBLIC_B64_PATH],
    [Directory.Data, DATA_B64_PATH],
  ] as const) {
    try {
      await Filesystem.writeFile({
        path,
        data: b64,
        directory,
        encoding: Encoding.UTF8,
        recursive: true,
      });
    } catch {
      // Continue writing remaining storage targets
    }
  }
}

function scoreBundle(b: PersistedSaveBundle): number {
  const ts = typeof b.updatedAt === 'number' ? b.updatedAt : 0;
  const lvl = typeof b.inventory?.currentLevel === 'number' ? b.inventory.currentLevel : 1;
  const flips = typeof b.inventory?.careerFlips === 'number' ? b.inventory.careerFlips : 0;
  const bars = typeof b.inventory?.careerBars === 'number' ? b.inventory.careerBars : 0;
  return ts > 1000 ? ts : lvl * 1000 + flips + bars;
}

export async function hydrateAllSaveLayers(): Promise<PersistedSaveBundle | null> {
  const [idbBundle, capBundles] = await Promise.all([
    readFromIdb(),
    readFromCapacitor(),
  ]);
  const lsBundle = readFromLocalStorage();

  const candidates = [lsBundle, idbBundle, ...capBundles].filter(
    (b): b is PersistedSaveBundle => Boolean(b && typeof b === 'object')
  );

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => scoreBundle(b) - scoreBundle(a));
  const best = candidates[0];
  const b64 = encodeBundleBase64(best);

  writeToLocalStorage(best, b64);
  void writeToIdb(b64);
  void writeToCapacitor(b64);

  return best;
}

let persistTimer: number | null = null;
let latestPendingBundle: PersistedSaveBundle | null = null;

export function persistSaveBundle(bundle: PersistedSaveBundle): void {
  latestPendingBundle = bundle;
  const b64Immediate = encodeBundleBase64(bundle);
  writeToLocalStorage(bundle, b64Immediate);

  if (persistTimer !== null) {
    window.clearTimeout(persistTimer);
  }
  persistTimer = window.setTimeout(() => {
    persistTimer = null;
    if (!latestPendingBundle) return;
    const snap = latestPendingBundle;
    const b64 = encodeBundleBase64(snap);
    void writeToIdb(b64);
    void writeToCapacitor(b64);
  }, 220);
}

export function validateImportedBundle(rawText: string): PersistedSaveBundle | null {
  const parsed = decodeBundlePayload(rawText);
  if (!parsed || typeof parsed !== 'object') return null;
  if (!parsed.inventory && !parsed.bestScores && !parsed.style) return null;
  return {
    version: 1,
    updatedAt: Date.now(),
    style: parsed.style ?? {},
    inventory: parsed.inventory ?? {},
    bestScores: parsed.bestScores ?? {},
    bestStars: parsed.bestStars ?? {},
  };
}
