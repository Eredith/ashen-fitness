import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BellRing, Sparkles, X } from 'lucide-react';
import {
  ACHIEVEMENT_CATALOG,
  BOSS_CATALOG,
  ITEM_CATALOG,
  WORKOUT_CATALOG,
} from './data/gameData';
import {
  AttributeKey,
  BattleState,
  DailyMission,
  EquipSlot,
  GameState,
  ReminderSettings,
} from './types/rpg';
import {
  applyExpGain,
  BattleActionType,
  checkItemUnlocks,
  computeDerivedStats,
  createInitialBattleState,
  createInitialGameState,
  evaluateNewAchievements,
  executeBattleTurn,
  getBonfireSoulCost,
  getTodayIsoDate,
} from './utils/rpgEngine';
import { soundFx } from './utils/soundFx';
import { EmberCanvas } from './components/EmberCanvas';
import { ActiveTab, Sidebar } from './components/Sidebar';
import { TopHud } from './components/TopHud';
import { CharacterOverview } from './components/CharacterOverview';
import { WorkoutPanel } from './components/WorkoutPanel';
import { BattleArena } from './components/BattleArena';
import { ArmoryAndAchievements } from './components/ArmoryAndAchievements';
import { NutritionPanel } from './components/NutritionPanel';
import { ProgressAndReminderPanel } from './components/ProgressAndReminderPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { LevelUpCeremonyData, LevelUpOverlay } from './components/LevelUpOverlay';
import { ResetModal } from './components/Modals';

const STORAGE_KEY = 'ashen_oath_rpg_fitness_v1';
const AUDIO_PREFS_KEY = 'ashen_oath_audio_prefs_v1';

function loadAudioPrefs(): {
  audioEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  bonfireEnabled: boolean;
  bonfireVolume: number;
} {
  try {
    const raw = localStorage.getItem(AUDIO_PREFS_KEY);
    if (!raw) {
      return {
        audioEnabled: true,
        musicEnabled: true,
        musicVolume: 0.45,
        bonfireEnabled: true,
        bonfireVolume: 0.55,
      };
    }
    const parsed = JSON.parse(raw) as Partial<{
      audioEnabled: boolean;
      musicEnabled: boolean;
      musicVolume: number;
      bonfireEnabled: boolean;
      bonfireVolume: number;
    }>;
    return {
      audioEnabled: parsed.audioEnabled ?? true,
      musicEnabled: parsed.musicEnabled ?? true,
      musicVolume: typeof parsed.musicVolume === 'number' ? parsed.musicVolume : 0.45,
      bonfireEnabled: parsed.bonfireEnabled ?? true,
      bonfireVolume: typeof parsed.bonfireVolume === 'number' ? parsed.bonfireVolume : 0.55,
    };
  } catch {
    return {
      audioEnabled: true,
      musicEnabled: true,
      musicVolume: 0.45,
      bonfireEnabled: true,
      bonfireVolume: 0.55,
    };
  }
}

function loadSavedState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const defaults = createInitialGameState();
    return {
      ...defaults,
      ...parsed,
      attributes: { ...defaults.attributes, ...(parsed.attributes || {}) },
      equipped: { ...defaults.equipped, ...(parsed.equipped || {}) },
      calories: { ...defaults.calories, ...(parsed.calories || {}) },
      weightProfile: { ...defaults.weightProfile, ...(parsed.weightProfile || {}) },
      reminder: { ...defaults.reminder, ...(parsed.reminder || {}) },
    };
  } catch {
    return createInitialGameState();
  }
}

interface ToastMessage {
  id: number;
  header: string;
  title: string;
  badge: string;
}

interface BannerMessage {
  id: number;
  main: string;
  sub: string;
}

export default function App() {
  const [state, setState] = useState<GameState>(() => loadSavedState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('character');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [initialAudio] = useState(() => loadAudioPrefs());
  const [audioEnabled, setAudioEnabled] = useState(initialAudio.audioEnabled);
  const [musicEnabled, setMusicEnabled] = useState(initialAudio.musicEnabled);
  const [musicVolume, setMusicVolume] = useState(initialAudio.musicVolume);
  const [bonfireEnabled, setBonfireEnabled] = useState(initialAudio.bonfireEnabled);
  const [bonfireVolume, setBonfireVolume] = useState(initialAudio.bonfireVolume);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [banner, setBanner] = useState<BannerMessage | null>(null);
  const [levelUpCeremony, setLevelUpCeremony] = useState<LevelUpCeremonyData | null>(null);
  const [reminderAlert, setReminderAlert] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const levelUpTimerRef = useRef<number | null>(null);

  const stats = useMemo(() => computeDerivedStats(state), [state]);

  const [battle, setBattle] = useState<BattleState>(() => {
    const boss = BOSS_CATALOG.find((b) => b.id === state.activeBossId) || BOSS_CATALOG[0];
    return createInitialBattleState(boss, stats.maxHp);
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Keep pre-combat player HP synced when equipping/unequipping HP gear or leveling VIG
  useEffect(() => {
    setBattle((prev) => {
      if (prev.status !== 'fighting' || prev.turnCount !== 1) return prev;
      if (prev.playerMaxHp === stats.maxHp) return prev;
      return {
        ...prev,
        playerMaxHp: stats.maxHp,
        playerHp: stats.maxHp,
      };
    });
  }, [stats.maxHp]);

  // Sync audio preferences and attach global gesture unlock + tactile UI button SFX
  useEffect(() => {
    soundFx.enabled = audioEnabled;
    soundFx.setMusicVolume(musicVolume);
    soundFx.setMusicEnabled(musicEnabled);
    soundFx.setBonfireVolume(bonfireVolume);
    soundFx.setBonfireEnabled(bonfireEnabled);
    try {
      localStorage.setItem(
        AUDIO_PREFS_KEY,
        JSON.stringify({
          audioEnabled,
          musicEnabled,
          musicVolume,
          bonfireEnabled,
          bonfireVolume,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [audioEnabled, musicEnabled, musicVolume, bonfireEnabled, bonfireVolume]);

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      soundFx.unlockFromGesture();
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button, [role="button"]');
      if (btn && !btn.hasAttribute('disabled')) {
        // Defer slightly so semantic click handlers fire first and set lastSemanticFxAt
        window.setTimeout(() => {
          soundFx.playUiClick(false);
        }, 12);
      }
    };
    const handleKeyDown = () => {
      soundFx.unlockFromGesture();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      soundFx.stopMusic();
      soundFx.stopBonfireAmbience();
    };
  }, []);

  const handleSelectTab = useCallback((tab: ActiveTab) => {
    soundFx.playTabSwitch();
    soundFx.setMusicMode(tab === 'battle' ? 'boss' : 'shrine');
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const showToast = useCallback((header: string, title: string, badge: string) => {
    setToast({ id: Date.now(), header, title, badge });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const showBanner = useCallback((main: string, sub: string) => {
    setBanner({ id: Date.now(), main, sub });
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => setBanner(null), 2800);
  }, []);

  const showLevelUpCeremony = useCallback(
    (prevLevel: number, newLevel: number, levelsGained: number, unspentStatPoints: number) => {
      const prevTier = Math.min(5, Math.floor(Math.max(1, prevLevel) / 5));
      const nextTier = Math.min(5, Math.floor(Math.max(1, newLevel) / 5));
      setLevelUpCeremony({
        id: Date.now(),
        newLevel,
        levelsGained,
        unspentStatPoints,
        emblemEvolved: nextTier > prevTier,
      });
      if (levelUpTimerRef.current) window.clearTimeout(levelUpTimerRef.current);
      levelUpTimerRef.current = window.setTimeout(() => setLevelUpCeremony(null), 4200);
    },
    []
  );

  const triggerWorkoutNotification = useCallback(
    (customMessage?: string) => {
      const msg = customMessage || state.reminder.label;
      soundFx.playReminderChime();
      setReminderAlert(msg);

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification('ASHEN OATH — Pengingat Workout', { body: msg });
        } catch {
          // Ignore browser notification errors in restricted contexts
        }
      }
    },
    [state.reminder.label]
  );

  // Scheduled Workout Reminder Checker
  useEffect(() => {
    if (!state.reminder.enabled) return;

    const checkSchedule = () => {
      const now = new Date();
      const today = getTodayIsoDate(now);
      const dayOfWeek = now.getDay();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHm = `${hh}:${mm}`;

      if (
        state.reminder.days.includes(dayOfWeek) &&
        state.reminder.time === currentHm &&
        state.reminder.lastTriggeredDate !== today
      ) {
        triggerWorkoutNotification(state.reminder.label);
        setState((prev) => ({
          ...prev,
          reminder: { ...prev.reminder, lastTriggeredDate: today },
        }));
      }
    };

    checkSchedule();
    const id = window.setInterval(checkSchedule, 15000);
    return () => window.clearInterval(id);
  }, [
    state.reminder.enabled,
    state.reminder.time,
    state.reminder.days,
    state.reminder.lastTriggeredDate,
    state.reminder.label,
    triggerWorkoutNotification,
  ]);

  // Unified progression processor (checks item drops, achievements, and EXP level-ups)
  const finalizeProgression = useCallback(
    (
      draft: GameState,
      baseExpGain: number,
      workoutTier?: number,
      customToast?: { header: string; title: string; badge: string }
    ): GameState => {
      const { nextState: leveledState, levelsGained } = applyExpGain(draft, baseExpGain);

      // Unlock progressive items
      const newItems = checkItemUnlocks(leveledState, workoutTier);
      const withItems: GameState = {
        ...leveledState,
        inventoryIds: [...leveledState.inventoryIds, ...newItems],
      };

      // Evaluate exclusive achievement badges
      const ach = evaluateNewAchievements(withItems);
      let finalState: GameState = {
        ...withItems,
        unlockedAchievements: [...withItems.unlockedAchievements, ...ach.newlyUnlockedIds],
        souls: withItems.souls + ach.bonusSouls,
      };

      let totalLevelsGained = levelsGained;
      if (ach.bonusExp > 0) {
        const achLevel = applyExpGain(finalState, ach.bonusExp);
        finalState = achLevel.nextState;
        totalLevelsGained += achLevel.levelsGained;
      }

      if (totalLevelsGained > 0) {
        soundFx.playLevelUp();
        showLevelUpCeremony(
          draft.level,
          finalState.level,
          totalLevelsGained,
          finalState.unspentStatPoints
        );
      } else if (ach.newlyUnlockedIds.length > 0) {
        const firstAch = ACHIEVEMENT_CATALOG.find((a) => a.id === ach.newlyUnlockedIds[0]);
        soundFx.playAchievement();
        if (firstAch) {
          showBanner(
            `BADGE EKSKLUSIF: ${firstAch.badgeName.toUpperCase()}`,
            `${firstAch.title} (+${firstAch.expReward} EXP)`
          );
        }
      }

      if (newItems.length > 0) {
        const firstItem = ITEM_CATALOG.find((i) => i.id === newItems[0]);
        if (firstItem) {
          soundFx.playLoot();
          showToast('ITEM BARU DIDAPAT', firstItem.name, firstItem.slot.toUpperCase());
        }
      } else if (customToast) {
        showToast(customToast.header, customToast.title, customToast.badge);
      }

      return finalState;
    },
    [showBanner, showLevelUpCeremony, showToast]
  );

  // =========================================================================
  // HANDLERS
  // =========================================================================
  const handleSpendStatPoint = (attr: AttributeKey) => {
    if (state.unspentStatPoints <= 0) return;
    soundFx.playStatUp();
    setState((prev) => ({
      ...prev,
      unspentStatPoints: prev.unspentStatPoints - 1,
      attributes: {
        ...prev.attributes,
        [attr]: prev.attributes[attr] + 1,
      },
    }));
    showToast('ATRIBUT MENINGKAT', `+1 ${attr} dari Poin Level Up`, 'STAT UP');
  };

  const handleBonfireLevelUp = (attr: AttributeKey) => {
    const cost = getBonfireSoulCost(state.level);
    if (state.souls < cost) {
      soundFx.playLocked();
      showToast('SOULS TIDAK CUKUP', `Butuh ${cost} Souls untuk +1 ${attr}`, 'BONFIRE');
      return;
    }
    soundFx.playStatUp();
    setState((prev) => ({
      ...prev,
      souls: prev.souls - cost,
      attributes: {
        ...prev.attributes,
        [attr]: prev.attributes[attr] + 1,
      },
    }));
    showToast('BONFIRE UPGRADE', `+1 ${attr} (-${cost} Souls)`, 'UPGRADED');
  };

  const handleToggleEquip = (itemId: string) => {
    const item = ITEM_CATALOG.find((i) => i.id === itemId);
    if (!item || !state.inventoryIds.includes(itemId)) return;

    const currentlyEquipped = state.equipped[item.slot] === item.id;
    if (!currentlyEquipped) {
      const currentVal = state.attributes[item.reqStat] || 5;
      if (currentVal < item.reqVal) {
        soundFx.playLocked();
        showToast(
          'SYARAT STAT BELUM TERPENUHI',
          `Butuh ${item.reqStat} ${item.reqVal} (Saat ini: ${currentVal})`,
          'TERKUNCI'
        );
        return;
      }
      soundFx.playEquip();
      showToast('ITEM TERPASANG', `${item.name} (${item.slot})`, item.element.toUpperCase());
    } else {
      soundFx.playUnequip();
    }

    setState((prev) => ({
      ...prev,
      equipped: {
        ...prev.equipped,
        [item.slot]: currentlyEquipped ? null : item.id,
      },
    }));
  };

  const handleUnequipSlot = (slot: EquipSlot) => {
    if (!state.equipped[slot]) return;
    soundFx.playUnequip();
    setState((prev) => ({
      ...prev,
      equipped: { ...prev.equipped, [slot]: null },
    }));
  };

  const handleCompleteWorkout = (workoutId: string) => {
    const wo = WORKOUT_CATALOG.find((w) => w.id === workoutId);
    if (!wo) return;

    const today = getTodayIsoDate();
    soundFx.playLoot();

    setState((prev) => {
      const currentStats = computeDerivedStats(prev);
      const earnedSouls = Math.round(
        wo.soulsReward * (1 + currentStats.soulBonusPct / 100)
      );
      const prevDay = prev.activityHistory[today] || {
        date: today,
        workoutsCount: 0,
        expEarned: 0,
        kcalConsumed: prev.calories.consumed,
        kcalTarget: prev.calories.target,
        hydrationGlasses: prev.hydrationByDate[today] || 0,
      };

      const draft: GameState = {
        ...prev,
        souls: prev.souls + earnedSouls,
        attackCharges: prev.attackCharges + wo.chargeReward,
        totalWorkoutsDone: prev.totalWorkoutsDone + 1,
        workoutCompletions: {
          ...prev.workoutCompletions,
          [wo.id]: (prev.workoutCompletions[wo.id] || 0) + 1,
        },
        activityHistory: {
          ...prev.activityHistory,
          [today]: {
            ...prevDay,
            workoutsCount: prevDay.workoutsCount + 1,
            expEarned: prevDay.expEarned + wo.expReward,
          },
        },
      };

      return finalizeProgression(draft, wo.expReward, wo.tier, {
        header: 'WORKOUT SELESAI',
        title: `${wo.name} (+${wo.expReward} EXP)`,
        badge: `+${wo.chargeReward} CHG`,
      });
    });
  };

  const handleAddHydration = () => {
    const today = getTodayIsoDate();
    soundFx.playHeal();
    setState((prev) => {
      const nextCount = (prev.hydrationByDate[today] || 0) + 1;
      const draft: GameState = {
        ...prev,
        hydrationByDate: { ...prev.hydrationByDate, [today]: nextCount },
      };
      return finalizeProgression(draft, 5, undefined, {
        header: 'HIDRASI TERCATAT',
        title: `Gelas Air Ke-${nextCount} Hari Ini`,
        badge: '+5 EXP',
      });
    });
  };

  const handleClaimMission = (mission: DailyMission) => {
    const today = getTodayIsoDate();
    const claimed = state.dailyMissionClaims[today] || [];
    if (claimed.includes(mission.id)) return;

    soundFx.playVictory();
    setState((prev) => {
      const draft: GameState = {
        ...prev,
        souls: prev.souls + mission.soulsReward,
        estusFlasks: prev.estusFlasks + mission.flaskReward,
        dailyMissionClaims: {
          ...prev.dailyMissionClaims,
          [today]: [...(prev.dailyMissionClaims[today] || []), mission.id],
        },
      };
      return finalizeProgression(draft, mission.expReward, undefined, {
        header: 'MISI HARIAN SELESAI',
        title: mission.title,
        badge: `+${mission.expReward} EXP`,
      });
    });
  };

  const handleSelectBoss = (bossId: string) => {
    const boss = BOSS_CATALOG.find((b) => b.id === bossId);
    if (!boss) return;
    setState((prev) => ({ ...prev, activeBossId: bossId }));
    setBattle(createInitialBattleState(boss, stats.maxHp));
  };

  const handleBattleAction = (action: BattleActionType) => {
    const boss = BOSS_CATALOG.find((b) => b.id === battle.activeBossId) || BOSS_CATALOG[0];
    const outcome = executeBattleTurn(
      battle,
      stats,
      boss,
      action,
      state.attackCharges,
      state.estusFlasks
    );

    setBattle(outcome.nextBattle);

    if (outcome.defeat) {
      soundFx.playDefeat();
    } else if (action === 'heal' && outcome.flasksSpent > 0) {
      soundFx.playHeal();
    } else if (action === 'guard') {
      soundFx.playGuard();
    } else if (action === 'elemental_art') {
      soundFx.playElementalAttack(stats.primaryElement, outcome.critLanded);
    } else if (outcome.critLanded) {
      soundFx.playCrit();
    } else {
      soundFx.playSlash();
    }

    setState((prev) => {
      let nextInventory = prev.inventoryIds;
      let nextDefeated = prev.defeatedBossIds;
      let nextBossesCount = prev.totalBossesDefeated;
      let nextSouls = prev.souls;
      let expToAdd = 0;

      if (outcome.victory) {
        soundFx.playVictory();
        const earnedSouls = Math.round(boss.rewardSouls * (1 + stats.soulBonusPct / 100));
        nextSouls += earnedSouls;
        expToAdd = boss.rewardExp;
        nextBossesCount += 1;
        if (!nextDefeated.includes(boss.id)) {
          nextDefeated = [...nextDefeated, boss.id];
        }
        if (boss.dropItemId && !nextInventory.includes(boss.dropItemId)) {
          nextInventory = [...nextInventory, boss.dropItemId];
        }
        showBanner('HEIR OF FIRE DESTROYED', `${boss.name} Tumbang (+${boss.rewardExp} EXP)`);
      }

      const draft: GameState = {
        ...prev,
        souls: nextSouls,
        attackCharges: Math.max(0, prev.attackCharges - outcome.chargesSpent),
        estusFlasks: Math.max(0, prev.estusFlasks - outcome.flasksSpent),
        totalStatusApplied: prev.totalStatusApplied + outcome.appliedStatusesCount,
        totalCritsLanded: prev.totalCritsLanded + (outcome.critLanded ? 1 : 0),
        totalBossesDefeated: nextBossesCount,
        defeatedBossIds: nextDefeated,
        inventoryIds: nextInventory,
      };

      return finalizeProgression(draft, expToAdd);
    });
  };

  const handleRestartBattle = () => {
    const boss = BOSS_CATALOG.find((b) => b.id === state.activeBossId) || BOSS_CATALOG[0];
    soundFx.playBonfire();
    setBattle(createInitialBattleState(boss, stats.maxHp));
  };

  const handleLogFood = (name: string, kcal: number, protein: number) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const today = getTodayIsoDate(now);
    soundFx.playLoot();

    setState((prev) => ({
      ...prev,
      calories: {
        ...prev.calories,
        consumed: prev.calories.consumed + kcal,
        logs: [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name,
            kcal,
            protein,
            time: timeStr,
            date: today,
          },
          ...prev.calories.logs,
        ],
      },
    }));
    showToast('ASUPAN DICATAT', `${name} (+${kcal} kkal)`, 'NUTRISI');
  };

  const handleRemoveFood = (id: string) => {
    setState((prev) => {
      const target = prev.calories.logs.find((l) => l.id === id);
      if (!target) return prev;
      return {
        ...prev,
        calories: {
          ...prev.calories,
          consumed: Math.max(0, prev.calories.consumed - target.kcal),
          logs: prev.calories.logs.filter((l) => l.id !== id),
        },
      };
    });
  };

  const handleResetDailyCalories = () => {
    soundFx.playBonfire();
    setState((prev) => ({
      ...prev,
      calories: { ...prev.calories, consumed: 0, logs: [] },
    }));
  };

  const handleClaimDeficitDay = () => {
    if (state.calories.consumed > state.calories.target) {
      showToast(
        'MELEBIHI TARGET KALORI',
        'Kalori hari ini di atas target defisit. Perbaiki besok atau sesuaikan log.',
        'HOLLOWING'
      );
      return;
    }

    soundFx.playVictory();
    setState((prev) => {
      const nextStreak = prev.deficitStreakDays + 1;
      const draft: GameState = {
        ...prev,
        deficitStreakDays: nextStreak,
        souls: prev.souls + 140,
        calories: { ...prev.calories, consumed: 0, logs: [] },
      };
      showBanner('EMBER RESTORED', `Streak Defisit Hari Ke-${nextStreak} Tercapai (+60 EXP)`);
      return finalizeProgression(draft, 60);
    });
  };

  const handleApplyCalculatedTarget = (tdee: number, target: number) => {
    soundFx.playBonfire();
    setState((prev) => ({
      ...prev,
      calories: { ...prev.calories, tdee, target },
    }));
    showToast('TARGET DIPERBARUI', `Target Defisit: ${target} kkal / hari`, 'TDEE');
  };

  const handleAddWeightLog = (weightKg: number, waistCm?: number, note?: string) => {
    const today = getTodayIsoDate();
    soundFx.playLoot();
    setState((prev) => {
      const draft: GameState = {
        ...prev,
        weightLogs: [
          ...prev.weightLogs,
          {
            id: `${Date.now()}`,
            date: today,
            weightKg,
            waistCm,
            note,
          },
        ],
      };
      return finalizeProgression(draft, 25, undefined, {
        header: 'BERAT BADAN TERCATAT',
        title: `${weightKg} kg tersimpan di grafik mingguan`,
        badge: '+25 EXP',
      });
    });
  };

  const handleUpdateTargetWeight = (targetKg: number) => {
    soundFx.playBonfire();
    setState((prev) => ({
      ...prev,
      weightProfile: { ...prev.weightProfile, targetWeightKg: targetKg },
    }));
    showToast('TARGET BERAT DISIMPAN', `Target baru: ${targetKg} kg`, 'PROGRES');
  };

  const handleUpdateReminder = (next: ReminderSettings) => {
    setState((prev) => ({ ...prev, reminder: next }));
  };

  const handleSaveSettings = (params: {
    charName: string;
    tdee: number;
    calorieTarget: number;
    targetWeightKg: number;
  }) => {
    soundFx.playBonfire();
    setState((prev) => ({
      ...prev,
      charName: params.charName,
      calories: {
        ...prev.calories,
        tdee: params.tdee,
        target: params.calorieTarget,
      },
      weightProfile: {
        ...prev.weightProfile,
        targetWeightKg: params.targetWeightKg,
      },
    }));
    showToast('PENGATURAN DISIMPAN', `${params.charName} · Defisit ${params.calorieTarget} kkal`, 'SAVED');
  };

  const handleResetGame = () => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = createInitialGameState();
    setState(fresh);
    setBattle(createInitialBattleState(BOSS_CATALOG[0], 150));
    setResetModalOpen(false);
    setActiveTab('character');
    soundFx.setMusicMode('shrine');
    soundFx.playBonfire();
    showBanner('NEW GAME — LV. 1 HUMAN DEPRIVED', 'Stats Rata 5 · EXP 0 · Tanpa Perlengkapan');
  };

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    soundFx.enabled = next;
    setAudioEnabled(next);
    if (next) soundFx.playToggle(true);
  };

  const handleToggleMusic = () => {
    const next = !musicEnabled;
    soundFx.unlockFromGesture();
    soundFx.playToggle(next);
    setMusicEnabled(next);
  };

  const handleChangeMusicVolume = (vol: number) => {
    soundFx.unlockFromGesture();
    setMusicVolume(vol);
  };

  const handleToggleBonfire = () => {
    const next = !bonfireEnabled;
    soundFx.unlockFromGesture();
    if (next) soundFx.playBonfire();
    else soundFx.playToggle(false);
    setBonfireEnabled(next);
  };

  const handleChangeBonfireVolume = (vol: number) => {
    soundFx.unlockFromGesture();
    setBonfireVolume(vol);
  };

  return (
    <div className="min-h-screen flex bg-[#090807] text-[#e0d8c8] relative">
      <EmberCanvas />

      <Sidebar
        state={state}
        activeTab={activeTab}
        mobileOpen={mobileMenuOpen}
        musicEnabled={musicEnabled}
        musicMode={activeTab === 'battle' ? 'boss' : 'shrine'}
        bonfireEnabled={bonfireEnabled}
        onToggleMusic={handleToggleMusic}
        onToggleBonfire={handleToggleBonfire}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectTab={handleSelectTab}
      />

      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <TopHud
          state={state}
          stats={stats}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

      {/* Floating Workout Reminder Alert (Always Visible Above Fold) */}
      {reminderAlert && (
        <div
          role="alert"
          className="fixed top-4 right-4 left-4 sm:left-auto sm:w-[420px] z-50 tab-enter"
        >
          <div className="bg-[#1b1009] border border-[#e26d28] rounded-xl p-4 flex items-start justify-between gap-3 shadow-[0_14px_40px_rgba(0,0,0,0.9)]">
            <div className="flex items-start gap-3">
              <BellRing className="w-5 h-5 text-[#e26d28] shrink-0 mt-0.5" />
              <div className="space-y-2">
                <div>
                  <div className="text-xs font-bold text-[#e26d28] uppercase">
                    Pengingat Jadwal Workout
                  </div>
                  <div className="text-xs sm:text-sm text-[#e0d8c8] mt-0.5">{reminderAlert}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleSelectTab('workout');
                    setReminderAlert(null);
                  }}
                  className="min-h-[34px] px-3 py-1 rounded-lg bg-[#e26d28] text-[#090807] text-xs font-bold cursor-pointer"
                >
                  Mulai Workout Sekarang
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReminderAlert(null)}
              aria-label="Tutup pengingat"
              className="text-[#9a8f7e] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 pb-16">
        <div key={activeTab} className="tab-enter">
          {activeTab === 'character' && (
            <CharacterOverview
              state={state}
              stats={stats}
              onSpendStatPoint={handleSpendStatPoint}
              onBonfireLevelUp={handleBonfireLevelUp}
              onUnequipSlot={handleUnequipSlot}
              onNavigate={handleSelectTab}
            />
          )}

          {activeTab === 'workout' && (
            <WorkoutPanel
              state={state}
              onCompleteWorkout={handleCompleteWorkout}
              onAddHydration={handleAddHydration}
              onClaimMission={handleClaimMission}
            />
          )}

          {activeTab === 'battle' && (
            <BattleArena
              state={state}
              stats={stats}
              battle={battle}
              onSelectBoss={handleSelectBoss}
              onAction={handleBattleAction}
              onRestartBattle={handleRestartBattle}
            />
          )}

          {activeTab === 'armory' && (
            <ArmoryAndAchievements
              state={state}
              stats={stats}
              onToggleEquip={handleToggleEquip}
            />
          )}

          {activeTab === 'nutrition' && (
            <NutritionPanel
              state={state}
              onLogFood={handleLogFood}
              onRemoveFood={handleRemoveFood}
              onResetDailyCalories={handleResetDailyCalories}
              onClaimDeficitDay={handleClaimDeficitDay}
              onApplyCalculatedTarget={handleApplyCalculatedTarget}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressAndReminderPanel
              state={state}
              onAddWeightLog={handleAddWeightLog}
              onUpdateTargetWeight={handleUpdateTargetWeight}
              onUpdateReminder={handleUpdateReminder}
              onTestReminder={() => triggerWorkoutNotification()}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPanel
              key={`${state.charName}-${state.calories.tdee}-${state.calories.target}-${state.weightProfile.targetWeightKg}`}
              state={state}
              audioEnabled={audioEnabled}
              musicEnabled={musicEnabled}
              musicVolume={musicVolume}
              bonfireEnabled={bonfireEnabled}
              bonfireVolume={bonfireVolume}
              onToggleAudio={handleToggleAudio}
              onToggleMusic={handleToggleMusic}
              onChangeMusicVolume={handleChangeMusicVolume}
              onToggleBonfire={handleToggleBonfire}
              onChangeBonfireVolume={handleChangeBonfireVolume}
              onSaveSettings={handleSaveSettings}
              onOpenResetModal={() => setResetModalOpen(true)}
              onGoToReminder={handleSelectTab}
            />
          )}
        </div>
      </main>
      </div>

      {/* Fullscreen Celebratory Soulsborne Banner */}
      {banner && (
        <div
          key={`banner-${banner.id}`}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none bg-black/55"
        >
          <div className="w-full py-9 sm:py-12 bg-gradient-to-r from-transparent via-[#090807]/98 to-transparent border-y border-[#c99e52]/55 text-center px-4 shadow-2xl">
            <div className="souls-banner-anim font-[var(--font-decorative)] text-2xl sm:text-4xl font-bold text-[#c99e52] uppercase">
              {banner.main}
            </div>
            <div className="font-[var(--font-lore)] italic text-base sm:text-xl text-[#e0d8c8] mt-2">
              {banner.sub}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Loot / Action Toast */}
      {toast && (
        <div
          key={`toast-${toast.id}`}
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#110f0d]/95 border border-[#c99e52]/75 px-4 py-3 rounded-lg shadow-2xl flex items-center gap-3 min-w-[270px] max-w-[92vw]"
        >
          <div className="w-9 h-9 rounded bg-[#1d1814] border border-[#3d3326] flex items-center justify-center text-[#c99e52] shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-mono uppercase text-[#9a8f7e]">
              {toast.header}
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#e0d8c8] truncate">
              {toast.title}
            </div>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#c99e52] shrink-0">
            {toast.badge}
          </span>
        </div>
      )}

      {/* Epic Dark Souls Level Up Ceremony */}
      <LevelUpOverlay ceremony={levelUpCeremony} />

      <ResetModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirm={handleResetGame}
      />
    </div>
  );
}
