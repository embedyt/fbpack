import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { PersistedSaveBundle } from '../storage/saveSystem';
import {
  CharacterStyle,
  LeaderboardEntry,
  OutfitId,
  PlayerInventory,
  QuestItem,
} from '../types/game';

interface CloudUserDoc {
  uid: string;
  displayName: string;
  currentLevel: number;
  coins: number;
  doubleCoinCharges: number;
  careerFlips: number;
  careerBars: number;
  casesOpened: number;
  questsCompleted: number;
  unlockedSkins: string[];
  unlockedPasses: string[];
  equippedPasses: string[];
  style: Record<string, unknown>;
  quests: QuestItem[];
  bestScores: Record<string, number>;
  bestStars: Record<string, number>;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

function clampInt(val: unknown, min: number, max: number, fallback = min): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function trimNumericMap(
  raw: Record<string, number> | undefined,
  maxKeys = 450
): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const entries = Object.entries(raw)
    .filter(([k, v]) => k.length > 0 && k.length <= 24 && typeof v === 'number' && Number.isFinite(v) && v >= 0)
    .map(([k, v]) => [k, Math.floor(v)] as const);
  if (entries.length <= maxKeys) {
    return Object.fromEntries(entries);
  }
  // Keep highest numeric stage keys so recent progress is always retained
  entries.sort((a, b) => Number(b[0]) - Number(a[0]));
  return Object.fromEntries(entries.slice(0, maxKeys));
}

function sanitizeDisplayName(name: string | null | undefined, email?: string | null): string {
  const raw = (name ?? '').trim() || (email ? email.split('@')[0] : '') || 'Athlete';
  return raw.slice(0, 40) || 'Athlete';
}

function sanitizeStyleForCloud(style: Partial<CharacterStyle>): Record<string, unknown> {
  const clean: Record<string, unknown> = {
    outfit: typeof style.outfit === 'string' ? style.outfit.slice(0, 32) : 'street',
    primaryColor: typeof style.primaryColor === 'string' ? style.primaryColor.slice(0, 24) : '#F97316',
    secondaryColor: typeof style.secondaryColor === 'string' ? style.secondaryColor.slice(0, 24) : '#1E293B',
    skinColor: typeof style.skinColor === 'string' ? style.skinColor.slice(0, 24) : '#F3C6A5',
    hairColor: typeof style.hairColor === 'string' ? style.hairColor.slice(0, 24) : '#1E293B',
    headband: Boolean(style.headband),
    trail: Boolean(style.trail),
    autoGrabBars: true,
    accessory: typeof style.accessory === 'string' ? style.accessory.slice(0, 24) : 'none',
    shoeStyle: typeof style.shoeStyle === 'string' ? style.shoeStyle.slice(0, 24) : 'classic',
    bodyScale: typeof style.bodyScale === 'string' ? style.bodyScale.slice(0, 24) : 'athletic',
    eyeStyle: typeof style.eyeStyle === 'string' ? style.eyeStyle.slice(0, 24) : 'dot',
    scarf: Boolean(style.scarf),
  };
  return clean;
}

function sanitizeQuestsForCloud(quests: QuestItem[] | undefined): QuestItem[] {
  if (!Array.isArray(quests)) return [];
  return quests.slice(0, 6).map((q) => ({
    id: String(q.id).slice(0, 64),
    kind: q.kind,
    difficulty: q.difficulty,
    title: String(q.title).slice(0, 60),
    description: String(q.description).slice(0, 140),
    target: clampInt(q.target, 1, 1000000, 1),
    progress: clampInt(q.progress, 0, 1000000, 0),
    rewardCoins: clampInt(q.rewardCoins, 0, 100000, 0),
    rewardDoubleLevels: clampInt(q.rewardDoubleLevels, 0, 100, 0),
    claimed: Boolean(q.claimed),
  }));
}

export async function loadCloudSave(uid: string): Promise<{
  bundle: PersistedSaveBundle | null;
  exists: boolean;
}> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      return { bundle: null, exists: false };
    }
    const data = snap.data() as CloudUserDoc;
    const updatedMs =
      data.updatedAt && typeof data.updatedAt.toMillis === 'function'
        ? data.updatedAt.toMillis()
        : Date.now();

    const bundle: PersistedSaveBundle = {
      version: 1,
      updatedAt: updatedMs,
      style: (data.style ?? {}) as Partial<CharacterStyle>,
      inventory: {
        coins: clampInt(data.coins, 0, 100000000, 0),
        currentLevel: clampInt(data.currentLevel, 1, 100000, 1),
        doubleCoinCharges: clampInt(data.doubleCoinCharges, 0, 10000, 0),
        careerFlips: clampInt(data.careerFlips, 0, 100000000, 0),
        careerBars: clampInt(data.careerBars, 0, 100000000, 0),
        casesOpened: clampInt(data.casesOpened, 0, 1000000, 0),
        questsCompleted: clampInt(data.questsCompleted, 0, 1000000, 0),
        unlockedSkins: (data.unlockedSkins ?? []) as OutfitId[],
        unlockedPasses: (data.unlockedPasses ?? []) as PlayerInventory['unlockedPasses'],
        equippedPasses: (data.equippedPasses ?? []) as PlayerInventory['equippedPasses'],
        quests: Array.isArray(data.quests) ? data.quests : [],
      },
      bestScores: data.bestScores ?? {},
      bestStars: data.bestStars ?? {},
    };

    return { bundle, exists: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudProgress(
  uid: string,
  displayName: string | null | undefined,
  email: string | null | undefined,
  bundle: PersistedSaveBundle,
  docExists: boolean
): Promise<void> {
  const inv = bundle.inventory ?? {};
  const cleanName = sanitizeDisplayName(displayName, email);
  const cleanScores = trimNumericMap(bundle.bestScores);
  const cleanStars = trimNumericMap(bundle.bestStars);
  const unlockedSkins = Array.isArray(inv.unlockedSkins)
    ? Array.from(new Set(inv.unlockedSkins.map((s) => String(s).slice(0, 32)))).slice(0, 40)
    : ['street'];
  if (unlockedSkins.length === 0) unlockedSkins.push('street');

  const unlockedPasses = Array.isArray(inv.unlockedPasses)
    ? Array.from(new Set(inv.unlockedPasses.map((p) => String(p).slice(0, 32)))).slice(0, 20)
    : [];
  const equippedPasses = Array.isArray(inv.equippedPasses)
    ? Array.from(new Set(inv.equippedPasses.map((p) => String(p).slice(0, 32)))).slice(0, 20)
    : [];

  const currentLevel = clampInt(inv.currentLevel, 1, 100000, 1);
  const careerFlips = clampInt(inv.careerFlips, 0, 100000000, 0);

  const userPayload = {
    uid,
    displayName: cleanName,
    currentLevel,
    coins: clampInt(inv.coins, 0, 100000000, 0),
    doubleCoinCharges: clampInt(inv.doubleCoinCharges, 0, 10000, 0),
    careerFlips,
    careerBars: clampInt(inv.careerBars, 0, 100000000, 0),
    casesOpened: clampInt(inv.casesOpened, 0, 1000000, 0),
    questsCompleted: clampInt(inv.questsCompleted, 0, 1000000, 0),
    unlockedSkins,
    unlockedPasses,
    equippedPasses,
    style: sanitizeStyleForCloud(bundle.style ?? {}),
    quests: sanitizeQuestsForCloud(inv.quests),
    bestScores: cleanScores,
    bestStars: cleanStars,
    updatedAt: serverTimestamp(),
  };

  const userPath = `users/${uid}`;
  try {
    if (docExists) {
      await updateDoc(doc(db, 'users', uid), userPayload);
    } else {
      await setDoc(doc(db, 'users', uid), {
        ...userPayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, docExists ? OperationType.UPDATE : OperationType.CREATE, userPath);
  }

  // Update public leaderboard entry (zero PII)
  const careerPoints = Object.values(cleanScores).reduce((sum, v) => sum + v, 0);
  const outfitRaw = typeof bundle.style?.outfit === 'string' ? bundle.style.outfit : 'street';
  const safeOutfit = /^[a-zA-Z0-9_\-]+$/.test(outfitRaw) ? outfitRaw.slice(0, 32) : 'street';

  const lbPath = `leaderboard/${uid}`;
  try {
    await setDoc(doc(db, 'leaderboard', uid), {
      uid,
      displayName: cleanName,
      outfit: safeOutfit,
      currentLevel,
      careerPoints: clampInt(careerPoints, 0, 1000000000, 0),
      careerFlips,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, lbPath);
  }
}

export async function loadLeaderboard(): Promise<LeaderboardEntry[]> {
  const path = 'leaderboard';
  try {
    const q = query(
      collection(db, path),
      where('careerPoints', '>=', 0),
      orderBy('careerPoints', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid ?? d.id),
        displayName: String(data.displayName ?? 'Athlete'),
        outfit: (data.outfit ?? 'street') as OutfitId,
        currentLevel: clampInt(data.currentLevel, 1, 100000, 1),
        careerPoints: clampInt(data.careerPoints, 0, 1000000000, 0),
        careerFlips: clampInt(data.careerFlips, 0, 100000000, 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function mergeSaveBundles(
  localBundle: PersistedSaveBundle,
  cloudBundle: PersistedSaveBundle
): PersistedSaveBundle {
  const lInv = localBundle.inventory ?? {};
  const cInv = cloudBundle.inventory ?? {};
  const cloudIsNewerOrHigher =
    (cInv.currentLevel ?? 1) > (lInv.currentLevel ?? 1) ||
    ((cInv.currentLevel ?? 1) === (lInv.currentLevel ?? 1) &&
      (cloudBundle.updatedAt ?? 0) >= (localBundle.updatedAt ?? 0));

  const primaryInv = cloudIsNewerOrHigher ? cInv : lInv;
  const secondaryInv = cloudIsNewerOrHigher ? lInv : cInv;

  const mergedScores: Record<string, number> = { ...(localBundle.bestScores ?? {}) };
  for (const [k, v] of Object.entries(cloudBundle.bestScores ?? {})) {
    mergedScores[k] = Math.max(mergedScores[k] ?? 0, v);
  }

  const mergedStars: Record<string, number> = { ...(localBundle.bestStars ?? {}) };
  for (const [k, v] of Object.entries(cloudBundle.bestStars ?? {})) {
    mergedStars[k] = Math.max(mergedStars[k] ?? 0, v);
  }

  return {
    version: 1,
    updatedAt: Math.max(localBundle.updatedAt ?? 0, cloudBundle.updatedAt ?? 0, Date.now()),
    style: cloudIsNewerOrHigher ? cloudBundle.style : localBundle.style,
    inventory: {
      ...primaryInv,
      currentLevel: Math.max(lInv.currentLevel ?? 1, cInv.currentLevel ?? 1),
      coins: Math.max(lInv.coins ?? 0, cInv.coins ?? 0),
      careerFlips: Math.max(lInv.careerFlips ?? 0, cInv.careerFlips ?? 0),
      careerBars: Math.max(lInv.careerBars ?? 0, cInv.careerBars ?? 0),
      casesOpened: Math.max(lInv.casesOpened ?? 0, cInv.casesOpened ?? 0),
      questsCompleted: Math.max(lInv.questsCompleted ?? 0, cInv.questsCompleted ?? 0),
      unlockedSkins: Array.from(
        new Set([...(primaryInv.unlockedSkins ?? []), ...(secondaryInv.unlockedSkins ?? [])])
      ),
      unlockedPasses: Array.from(
        new Set([...(primaryInv.unlockedPasses ?? []), ...(secondaryInv.unlockedPasses ?? [])])
      ),
    },
    bestScores: mergedScores,
    bestStars: mergedStars,
  };
}
