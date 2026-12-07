import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { soundEngine } from './audio/soundEngine';
import { AuthModal } from './components/AuthModal';
import { CustomizeSheet } from './components/CustomizeSheet';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GamePlayView } from './components/GamePlayView';
import { ModeMapSelector } from './components/ModeMapSelector';
import { QuestsSheet } from './components/QuestsSheet';
import { ShopSheet } from './components/ShopSheet';
import { DEFAULT_CHARACTER_STYLE, GAME_MAPS, OUTFIT_PRESETS } from './data/maps';
import {
  CASE_DEFS,
  createInitialQuests,
  DEFAULT_INVENTORY,
  GAME_PASSES,
  generateQuest,
  QUEST_TEMPLATES,
  rollCaseDrop,
} from './data/passes';
import { generateCampaignLevel } from './data/randomRun';
import { auth } from './firebase';
import {
  loadCloudSave,
  mergeSaveBundles,
  saveCloudProgress,
} from './services/cloudSync';
import {
  encodeBundleBase64,
  PersistedSaveBundle,
  persistSaveBundle,
  STORAGE_INVENTORY_KEY,
  STORAGE_SCORES_KEY,
  STORAGE_STARS_KEY,
  STORAGE_STYLE_KEY,
  validateImportedBundle,
} from './storage/saveSystem';
import {
  CaseDropResult,
  CaseTierId,
  CharacterStyle,
  GameMap,
  OutfitId,
  PassId,
  PlayerInventory,
  QuestDifficulty,
  QuestItem,
} from './types/game';

const VALID_PASS_IDS = new Set<string>(GAME_PASSES.map((p) => p.id));

function filterValidPasses(list: unknown): PassId[] {
  if (!Array.isArray(list)) return [];
  return list.filter((id): id is PassId => typeof id === 'string' && VALID_PASS_IDS.has(id));
}

function normalizeStyle(raw: unknown): CharacterStyle {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_CHARACTER_STYLE, autoGrabBars: true };
  }
  const r = raw as Partial<CharacterStyle>;
  return {
    ...DEFAULT_CHARACTER_STYLE,
    ...r,
    accessory: r.accessory ?? DEFAULT_CHARACTER_STYLE.accessory,
    shoeStyle: r.shoeStyle ?? DEFAULT_CHARACTER_STYLE.shoeStyle,
    bodyScale: r.bodyScale ?? DEFAULT_CHARACTER_STYLE.bodyScale,
    eyeStyle: r.eyeStyle ?? DEFAULT_CHARACTER_STYLE.eyeStyle,
    scarf: r.scarf ?? DEFAULT_CHARACTER_STYLE.scarf,
    autoGrabBars: true,
  };
}

function loadStoredStyle(initial?: PersistedSaveBundle | null): CharacterStyle {
  if (initial?.style) return normalizeStyle(initial.style);
  try {
    const raw =
      localStorage.getItem(STORAGE_STYLE_KEY) ??
      localStorage.getItem('noomiclone_style_v1');
    if (!raw) return { ...DEFAULT_CHARACTER_STYLE, autoGrabBars: true };
    return normalizeStyle(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_CHARACTER_STYLE, autoGrabBars: true };
  }
}

function loadStoredNumbers(
  key: string,
  initial?: Record<string, number>
): Record<string, number> {
  if (initial && typeof initial === 'object') return { ...initial };
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function inferQuestDifficulty(q: QuestItem): QuestDifficulty {
  if (q.difficulty === 'easy' || q.difficulty === 'medium' || q.difficulty === 'hard') {
    return q.difficulty;
  }
  if (q.rewardDoubleLevels >= 4) return 'hard';
  if (q.rewardDoubleLevels >= 1) return 'medium';
  const tpl = QUEST_TEMPLATES.find((t) => t.kind === q.kind);
  return tpl?.difficulty ?? 'easy';
}

function sanitizeQuests(rawQuests: unknown): QuestItem[] {
  if (!Array.isArray(rawQuests) || rawQuests.length === 0) {
    return createInitialQuests();
  }
  const valid = rawQuests
    .filter(
      (q): q is QuestItem =>
        Boolean(q) &&
        typeof q === 'object' &&
        typeof (q as QuestItem).id === 'string' &&
        typeof (q as QuestItem).kind === 'string' &&
        typeof (q as QuestItem).target === 'number' &&
        typeof (q as QuestItem).progress === 'number' &&
        typeof (q as QuestItem).rewardCoins === 'number' &&
        typeof (q as QuestItem).rewardDoubleLevels === 'number'
    )
    .map((q) => ({
      ...q,
      difficulty: inferQuestDifficulty(q),
    }));

  if (valid.length === 0) {
    return createInitialQuests();
  }

  const result = valid.slice(0, 6);
  const desiredPool: QuestDifficulty[] = ['easy', 'easy', 'medium', 'medium', 'hard', 'hard'];
  while (result.length < 6) {
    const existingKinds = result.map((q) => q.kind);
    const easyCount = result.filter((q) => q.difficulty === 'easy').length;
    const medCount = result.filter((q) => q.difficulty === 'medium').length;
    const nextDiff: QuestDifficulty =
      easyCount < 2 ? 'easy' : medCount < 2 ? 'medium' : desiredPool[result.length] ?? 'hard';
    result.push(generateQuest(0, existingKinds, nextDiff));
  }

  return result;
}

function normalizeInventory(parsed: Partial<PlayerInventory>): PlayerInventory {
  return {
    coins: typeof parsed.coins === 'number' ? parsed.coins : 0,
    unlockedPasses: filterValidPasses(parsed.unlockedPasses),
    equippedPasses: filterValidPasses(parsed.equippedPasses),
    unlockedSkins: Array.isArray(parsed.unlockedSkins)
      ? Array.from(new Set([...DEFAULT_INVENTORY.unlockedSkins, ...parsed.unlockedSkins]))
      : DEFAULT_INVENTORY.unlockedSkins,
    currentLevel:
      typeof parsed.currentLevel === 'number' && parsed.currentLevel >= 1
        ? Math.floor(parsed.currentLevel)
        : 1,
    doubleCoinCharges:
      typeof parsed.doubleCoinCharges === 'number' && parsed.doubleCoinCharges > 0
        ? Math.floor(parsed.doubleCoinCharges)
        : 0,
    careerFlips:
      typeof parsed.careerFlips === 'number' && parsed.careerFlips > 0
        ? Math.floor(parsed.careerFlips)
        : 0,
    careerBars:
      typeof parsed.careerBars === 'number' && parsed.careerBars > 0
        ? Math.floor(parsed.careerBars)
        : 0,
    casesOpened:
      typeof parsed.casesOpened === 'number' && parsed.casesOpened > 0
        ? Math.floor(parsed.casesOpened)
        : 0,
    quests: sanitizeQuests(parsed.quests),
    questsCompleted:
      typeof parsed.questsCompleted === 'number' && parsed.questsCompleted > 0
        ? Math.floor(parsed.questsCompleted)
        : 0,
  };
}

function loadStoredInventory(initial?: PersistedSaveBundle | null): PlayerInventory {
  if (initial?.inventory) return normalizeInventory(initial.inventory);
  try {
    const raw = localStorage.getItem(STORAGE_INVENTORY_KEY);
    if (!raw) return DEFAULT_INVENTORY;
    return normalizeInventory(JSON.parse(raw) as Partial<PlayerInventory>);
  } catch {
    return DEFAULT_INVENTORY;
  }
}

interface ActiveStageState {
  stageNumber: number;
  isCustom?: boolean;
  map: GameMap;
}

interface AppProps {
  initialSave?: PersistedSaveBundle | null;
}

export default function App({ initialSave = null }: AppProps) {
  const [activeStage, setActiveStage] = useState<ActiveStageState | null>(null);
  const [characterStyle, setCharacterStyle] = useState<CharacterStyle>(() =>
    loadStoredStyle(initialSave)
  );
  const [inventory, setInventory] = useState<PlayerInventory>(() =>
    loadStoredInventory(initialSave)
  );
  const [bestScores, setBestScores] = useState<Record<string, number>>(() =>
    loadStoredNumbers(STORAGE_SCORES_KEY, initialSave?.bestScores)
  );
  const [bestStars, setBestStars] = useState<Record<string, number>>(() =>
    loadStoredNumbers(STORAGE_STARS_KEY, initialSave?.bestStars)
  );
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [questsOpen, setQuestsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [muted, setMuted] = useState(false);

  // Firebase Auth & Cloud Sync State
  const [user, setUser] = useState<User | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);

  const cloudDocExistsRef = useRef(false);
  const hasLoadedCloudRef = useRef(false);
  const skipNextDebouncedSyncRef = useRef(false);

  const latestBundleRef = useRef<PersistedSaveBundle>({
    version: 1,
    updatedAt: Date.now(),
    style: { ...characterStyle, autoGrabBars: true },
    inventory,
    bestScores,
    bestStars,
  });

  latestBundleRef.current = {
    version: 1,
    updatedAt: Date.now(),
    style: { ...characterStyle, autoGrabBars: true },
    inventory,
    bestScores,
    bestStars,
  };

  // Mirror full save bundle to localStorage, IndexedDB, Capacitor Preferences, and Filesystem
  useEffect(() => {
    persistSaveBundle({
      version: 1,
      updatedAt: Date.now(),
      style: { ...characterStyle, autoGrabBars: true },
      inventory,
      bestScores,
      bestStars,
    });
  }, [characterStyle, inventory, bestScores, bestStars]);

  // Listen for Firebase Auth state & reconcile cloud save
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthResolved(true);

      if (!nextUser) {
        cloudDocExistsRef.current = false;
        hasLoadedCloudRef.current = false;
        setSyncStatus('idle');
        return;
      }

      hasLoadedCloudRef.current = false;
      setSyncStatus('syncing');

      void (async () => {
        try {
          const { bundle: cloudBundle, exists } = await loadCloudSave(nextUser.uid);
          cloudDocExistsRef.current = exists;

          if (cloudBundle) {
            const merged = mergeSaveBundles(latestBundleRef.current, cloudBundle);
            const nextStyle = normalizeStyle(merged.style);
            const nextInv = normalizeInventory(merged.inventory);
            const nextScores = merged.bestScores ?? {};
            const nextStars = merged.bestStars ?? {};

            skipNextDebouncedSyncRef.current = true;
            setCharacterStyle(nextStyle);
            setInventory(nextInv);
            setBestScores(nextScores);
            setBestStars(nextStars);

            const normalizedMerged: PersistedSaveBundle = {
              version: 1,
              updatedAt: Date.now(),
              style: nextStyle,
              inventory: nextInv,
              bestScores: nextScores,
              bestStars: nextStars,
            };
            persistSaveBundle(normalizedMerged);

            await saveCloudProgress(
              nextUser.uid,
              nextUser.displayName,
              nextUser.email,
              normalizedMerged,
              exists
            );
            cloudDocExistsRef.current = true;
          } else {
            await saveCloudProgress(
              nextUser.uid,
              nextUser.displayName,
              nextUser.email,
              latestBundleRef.current,
              false
            );
            cloudDocExistsRef.current = true;
          }

          hasLoadedCloudRef.current = true;
          setSyncStatus('synced');
          setLastSyncedAt(Date.now());
        } catch (err) {
          console.error('Cloud sync initialization failed:', err);
          hasLoadedCloudRef.current = true;
          setSyncStatus('error');
        }
      })();
    });

    return () => unsub();
  }, []);

  // Debounced auto-sync to Firestore whenever local progress updates while signed in
  useEffect(() => {
    if (!authResolved || !user || !hasLoadedCloudRef.current) return;
    if (skipNextDebouncedSyncRef.current) {
      skipNextDebouncedSyncRef.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      setSyncStatus('syncing');
      void saveCloudProgress(
        user.uid,
        user.displayName,
        user.email,
        {
          version: 1,
          updatedAt: Date.now(),
          style: { ...characterStyle, autoGrabBars: true },
          inventory,
          bestScores,
          bestStars,
        },
        cloudDocExistsRef.current
      )
        .then(() => {
          cloudDocExistsRef.current = true;
          setSyncStatus('synced');
          setLastSyncedAt(Date.now());
        })
        .catch((err) => {
          console.error('Auto cloud save failed:', err);
          setSyncStatus('error');
        });
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [authResolved, user, characterStyle, inventory, bestScores, bestStars]);

  const handleManualSync = useCallback(async () => {
    if (!user) return;
    setSyncStatus('syncing');
    try {
      await saveCloudProgress(
        user.uid,
        user.displayName,
        user.email,
        latestBundleRef.current,
        cloudDocExistsRef.current
      );
      cloudDocExistsRef.current = true;
      setSyncStatus('synced');
      setLastSyncedAt(Date.now());
    } catch (err) {
      console.error('Manual cloud sync failed:', err);
      setSyncStatus('error');
    }
  }, [user]);

  const handleExportSave = useCallback(() => {
    const bundle: PersistedSaveBundle = {
      version: 1,
      updatedAt: Date.now(),
      style: { ...characterStyle, autoGrabBars: true },
      inventory,
      bestScores,
      bestStars,
    };
    try {
      const b64 = encodeBundleBase64(bundle);
      const blob = new Blob([b64], {
        type: 'text/plain;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `flipbar-save-lvl${inventory.currentLevel}.b64`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Ignore export errors in restricted WebViews
    }
  }, [characterStyle, inventory, bestScores, bestStars]);

  const handleImportSave = useCallback((rawJson: string): boolean => {
    const validated = validateImportedBundle(rawJson);
    if (!validated) return false;
    const nextStyle = normalizeStyle(validated.style);
    const nextInv = normalizeInventory(validated.inventory);
    const nextScores = validated.bestScores ?? {};
    const nextStars = validated.bestStars ?? {};

    setCharacterStyle(nextStyle);
    setInventory(nextInv);
    setBestScores(nextScores);
    setBestStars(nextStars);
    persistSaveBundle({
      version: 1,
      updatedAt: Date.now(),
      style: nextStyle,
      inventory: nextInv,
      bestScores: nextScores,
      bestStars: nextStars,
    });
    return true;
  }, []);

  const activeScoreKey = activeStage?.isCustom
    ? activeStage.map.id
    : activeStage
    ? String(activeStage.stageNumber)
    : '1';

  const handleBestScoreUpdate = useCallback(
    (stageNumber: number, score: number) => {
      const key = activeStage?.isCustom ? activeStage.map.id : String(stageNumber);
      setBestScores((prev) => {
        if ((prev[key] ?? 0) >= score) return prev;
        return { ...prev, [key]: score };
      });
    },
    [activeStage]
  );

  const handleBestStarsUpdate = useCallback(
    (stageNumber: number, stars: number) => {
      const key = activeStage?.isCustom ? activeStage.map.id : String(stageNumber);
      setBestStars((prev) => {
        if ((prev[key] ?? 0) >= stars) return prev;
        return { ...prev, [key]: stars };
      });
    },
    [activeStage]
  );

  const handleCoinsEarned = useCallback((amount: number) => {
    if (amount <= 0) return;
    setInventory((prev) => ({
      ...prev,
      coins: prev.coins + amount,
    }));
  }, []);

  const handleStageCleared = useCallback(
    (stageNum: number) => {
      const isCustom = Boolean(activeStage?.isCustom);
      setInventory((prev) => {
        const nextLevel =
          !isCustom && stageNum >= 1
            ? Math.max(prev.currentLevel, stageNum + 1)
            : prev.currentLevel;
        const nextCharges = prev.doubleCoinCharges > 0 ? prev.doubleCoinCharges - 1 : 0;
        return {
          ...prev,
          currentLevel: nextLevel,
          doubleCoinCharges: nextCharges,
        };
      });
    },
    [activeStage]
  );

  const handleBonusAttemptConsumed = useCallback(
    (stageNum: number) => {
      if (activeStage?.isCustom || stageNum < 1) return;
      setInventory((prev) => {
        const nextLevel = stageNum + 1;
        if (nextLevel <= prev.currentLevel) return prev;
        return { ...prev, currentLevel: nextLevel };
      });
    },
    [activeStage]
  );

  const handleRunStatsCommit = useCallback(
    (delta: {
      flips: number;
      bars: number;
      score: number;
      stars: number;
      coins: number;
      levels: number;
      trampolines: number;
      rings: number;
      landings: number;
    }) => {
      setInventory((prev) => {
        const nextQuests = prev.quests.map((q) => {
          let add = 0;
          if (q.kind === 'flips') add = delta.flips;
          else if (q.kind === 'bars') add = delta.bars;
          else if (q.kind === 'score') add = delta.score;
          else if (q.kind === 'stars') add = delta.stars;
          else if (q.kind === 'coins') add = delta.coins;
          else if (q.kind === 'levels') add = delta.levels;
          else if (q.kind === 'trampolines') add = delta.trampolines;
          else if (q.kind === 'rings') add = delta.rings;
          else if (q.kind === 'landings') add = delta.landings;
          if (add <= 0) return q;
          return {
            ...q,
            progress: Math.min(q.target, q.progress + add),
          };
        });
        return {
          ...prev,
          careerFlips: prev.careerFlips + delta.flips,
          careerBars: prev.careerBars + delta.bars,
          quests: nextQuests,
        };
      });
    },
    []
  );

  const handleClaimQuest = useCallback((questId: string) => {
    setInventory((prev) => {
      const idx = prev.quests.findIndex((q) => q.id === questId);
      if (idx === -1) return prev;
      const targetQuest = prev.quests[idx];
      if (targetQuest.progress < targetQuest.target) return prev;

      const otherKinds = prev.quests
        .filter((q) => q.id !== questId)
        .map((q) => q.kind);
      const nextCompleted = prev.questsCompleted + 1;
      const replacement = generateQuest(
        nextCompleted,
        otherKinds,
        targetQuest.difficulty
      );
      const nextQuests = [...prev.quests];
      nextQuests[idx] = replacement;

      return {
        ...prev,
        coins: prev.coins + targetQuest.rewardCoins,
        doubleCoinCharges: prev.doubleCoinCharges + targetQuest.rewardDoubleLevels,
        quests: nextQuests,
        questsCompleted: nextCompleted,
      };
    });
  }, []);

  const handleEquipSkin = useCallback((skinId: OutfitId) => {
    const preset = OUTFIT_PRESETS.find((p) => p.id === skinId);
    if (!preset) return;
    setCharacterStyle((prev) => ({
      ...prev,
      outfit: preset.id,
      primaryColor: preset.primaryColor,
      secondaryColor: preset.secondaryColor,
      headband: preset.headband,
      autoGrabBars: true,
    }));
  }, []);

  const handleOpenCase = useCallback(
    (tier: CaseTierId): CaseDropResult | null => {
      const crate = CASE_DEFS.find((c) => c.id === tier);
      if (!crate || inventory.coins < crate.price) return null;

      const drop = rollCaseDrop(tier, inventory);
      const coinGain = (drop.coinsAwarded ?? 0) + (drop.duplicateRefund ?? 0);

      setInventory((prev) => {
        if (prev.coins < crate.price) return prev;
        const nextPasses =
          drop.passId && !prev.unlockedPasses.includes(drop.passId)
            ? [...prev.unlockedPasses, drop.passId]
            : prev.unlockedPasses;
        const nextEquipped =
          drop.passId && !prev.equippedPasses.includes(drop.passId)
            ? [...prev.equippedPasses, drop.passId]
            : prev.equippedPasses;
        const nextSkins =
          drop.skinId && !prev.unlockedSkins.includes(drop.skinId)
            ? [...prev.unlockedSkins, drop.skinId]
            : prev.unlockedSkins;

        return {
          ...prev,
          coins: prev.coins - crate.price + coinGain,
          unlockedPasses: nextPasses,
          equippedPasses: nextEquipped,
          unlockedSkins: nextSkins,
          casesOpened: prev.casesOpened + 1,
        };
      });

      if (drop.skinId && !drop.duplicateRefund) {
        handleEquipSkin(drop.skinId);
      }

      return drop;
    },
    [inventory, handleEquipSkin]
  );

  const handleUnlockPass = useCallback((passId: PassId, price: number) => {
    setInventory((prev) => {
      if (prev.unlockedPasses.includes(passId) || prev.coins < price) return prev;
      return {
        ...prev,
        coins: prev.coins - price,
        unlockedPasses: [...prev.unlockedPasses, passId],
        equippedPasses: [...prev.equippedPasses, passId],
      };
    });
  }, []);

  const handleToggleEquipPass = useCallback((passId: PassId) => {
    setInventory((prev) => {
      if (!prev.unlockedPasses.includes(passId)) return prev;
      const isEquipped = prev.equippedPasses.includes(passId);
      return {
        ...prev,
        equippedPasses: isEquipped
          ? prev.equippedPasses.filter((id) => id !== passId)
          : [...prev.equippedPasses, passId],
      };
    });
  }, []);

  const handleUnlockSkin = useCallback(
    (skinId: OutfitId, price: number) => {
      setInventory((prev) => {
        if (prev.unlockedSkins.includes(skinId) || prev.coins < price) return prev;
        return {
          ...prev,
          coins: prev.coins - price,
          unlockedSkins: [...prev.unlockedSkins, skinId],
        };
      });
      handleEquipSkin(skinId);
    },
    [handleEquipSkin]
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.muted = next;
      return next;
    });
  }, []);

  const handleStartCampaign = useCallback(() => {
    soundEngine.unlock();
    const levelNum = Math.max(1, inventory.currentLevel);
    setActiveStage({
      stageNumber: levelNum,
      isCustom: false,
      map: generateCampaignLevel(levelNum),
    });
  }, [inventory.currentLevel]);

  const handlePlayCustomMap = useCallback((selectedMap: GameMap) => {
    soundEngine.unlock();
    setActiveStage({
      stageNumber: 0,
      isCustom: true,
      map: { ...selectedMap },
    });
  }, []);

  const handleNextStage = useCallback(() => {
    setActiveStage((prev) => {
      if (!prev) return null;
      if (prev.isCustom) {
        const curIdx = GAME_MAPS.findIndex((m) => m.id === prev.map.id);
        const nextMap = GAME_MAPS[(curIdx >= 0 ? curIdx + 1 : 0) % GAME_MAPS.length];
        return {
          stageNumber: 0,
          isCustom: true,
          map: { ...nextMap },
        };
      }
      const nextStageNum = prev.stageNumber + 1;
      return {
        stageNumber: nextStageNum,
        isCustom: false,
        map: generateCampaignLevel(nextStageNum),
      };
    });
  }, []);

  const hasDoubleCoins = inventory.doubleCoinCharges > 0;
  const claimableQuestsCount = inventory.quests.filter(
    (q) => q.progress >= q.target
  ).length;

  return (
    <ErrorBoundary>
      <div className="h-full w-full bg-slate-950 overflow-hidden">
        {activeStage ? (
          <GamePlayView
            key={`${activeStage.isCustom ? 'custom' : 'lvl'}-${activeStage.map.id}-${activeStage.stageNumber}`}
            map={activeStage.map}
            style={characterStyle}
            equippedPasses={inventory.equippedPasses}
            hasDoubleCoins={hasDoubleCoins}
            coins={inventory.coins}
            doubleCoinCharges={inventory.doubleCoinCharges}
            claimableQuestsCount={claimableQuestsCount}
            bestScore={bestScores[activeScoreKey] ?? 0}
            bestStars={bestStars[activeScoreKey] ?? 0}
            stageNumber={activeStage.stageNumber}
            isCustomStage={Boolean(activeStage.isCustom)}
            muted={muted}
            onToggleMute={handleToggleMute}
            onBestScoreUpdate={handleBestScoreUpdate}
            onBestStarsUpdate={handleBestStarsUpdate}
            onCoinsEarned={handleCoinsEarned}
            onStageCleared={handleStageCleared}
            onBonusAttemptConsumed={handleBonusAttemptConsumed}
            onRunStatsCommit={handleRunStatsCommit}
            onOpenQuests={() => setQuestsOpen(true)}
            onOpenShop={() => setShopOpen(true)}
            onOpenCustomize={() => setCustomizeOpen(true)}
            onNextMap={handleNextStage}
            onBackToMenu={() => setActiveStage(null)}
          />
        ) : (
          <ModeMapSelector
            bestScores={bestScores}
            bestStars={bestStars}
            coins={inventory.coins}
            careerFlips={inventory.careerFlips}
            careerBars={inventory.careerBars}
            doubleCoinCharges={inventory.doubleCoinCharges}
            quests={inventory.quests}
            currentLevel={inventory.currentLevel}
            equippedPasses={inventory.equippedPasses}
            user={user}
            syncStatus={syncStatus}
            onOpenAuth={() => setAuthOpen(true)}
            onStartCampaign={handleStartCampaign}
            onPlayCustomMap={handlePlayCustomMap}
            onOpenCustomize={() => setCustomizeOpen(true)}
            onOpenShop={() => setShopOpen(true)}
            onOpenQuests={() => setQuestsOpen(true)}
          />
        )}

        <CustomizeSheet
          open={customizeOpen}
          style={characterStyle}
          unlockedSkins={inventory.unlockedSkins}
          onChange={(next) => setCharacterStyle({ ...next, autoGrabBars: true })}
          onExportSave={handleExportSave}
          onImportSave={handleImportSave}
          onOpenShop={() => setShopOpen(true)}
          onClose={() => setCustomizeOpen(false)}
        />

        <ShopSheet
          open={shopOpen}
          inventory={inventory}
          style={characterStyle}
          onOpenCase={handleOpenCase}
          onUnlockPass={handleUnlockPass}
          onToggleEquipPass={handleToggleEquipPass}
          onUnlockSkin={handleUnlockSkin}
          onEquipSkin={handleEquipSkin}
          onClose={() => setShopOpen(false)}
        />

        <QuestsSheet
          open={questsOpen}
          inventory={inventory}
          onClaimQuest={handleClaimQuest}
          onClose={() => setQuestsOpen(false)}
        />

        <AuthModal
          open={authOpen}
          user={user}
          syncStatus={syncStatus}
          lastSyncedAt={lastSyncedAt}
          onManualSync={handleManualSync}
          onClose={() => setAuthOpen(false)}
        />
      </div>
    </ErrorBoundary>
  );
}
