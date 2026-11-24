import {
  ACHIEVEMENT_CATALOG,
  BOSS_CATALOG,
  ITEM_CATALOG,
  POTION_RECIPES,
  WEEKLY_RAID_BOSSES,
  WORKOUT_CATALOG,
} from '../data/gameData';
import {
  ActiveStatusEffect,
  AttributeKey,
  BattleBuffId,
  BattleState,
  BossDef,
  CraftingMaterialId,
  ElementType,
  GameItem,
  GameState,
  PhysiqueStageMeta,
  PotionRecipe,
  StatusEffectSpec,
  WeeklyRaidState,
  WeightLogEntry,
} from '../types/rpg';

export function getTodayIsoDate(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayIsoDate(now = new Date()): string {
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  return getTodayIsoDate(y);
}

export function computeNextWorkoutStreak(
  lastWorkoutDate: string | null,
  currentStreak: number,
  now = new Date()
): number {
  const today = getTodayIsoDate(now);
  const yesterday = getYesterdayIsoDate(now);
  if (lastWorkoutDate === today) {
    return Math.max(1, currentStreak);
  }
  if (lastWorkoutDate === yesterday) {
    return Math.max(1, currentStreak) + 1;
  }
  return 1;
}

export function getStreakBonusPct(streakDays: number): number {
  return Math.min(50, Math.max(0, Math.floor(streakDays)) * 10);
}

export function getLast7DaysDates(now = new Date()): { date: string; label: string }[] {
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const result: { date: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    result.push({
      date: getTodayIsoDate(d),
      label: dayNames[d.getDay()],
    });
  }
  return result;
}

export function expRequiredForLevel(level: number): number {
  return Math.round(100 + Math.max(0, level - 1) * 60);
}

export function getIsoWeekKey(now = new Date()): string {
  const date = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function createWeeklyRaidState(now = new Date()): WeeklyRaidState {
  const weekKey = getIsoWeekKey(now);
  const weekNum = parseInt(weekKey.split('-W')[1] || '1', 10);
  const template = WEEKLY_RAID_BOSSES[(Math.max(1, weekNum) - 1) % WEEKLY_RAID_BOSSES.length];
  return {
    weekKey,
    bossId: template.id,
    bossName: template.name,
    bossTitle: template.title,
    bossMaxHp: template.maxHp,
    bossHp: template.maxHp,
    totalDamageDealt: 0,
    lastContributionDate: null,
    regenCheckedDate: null,
    rewardClaimed: false,
    regenEvents: 0,
  };
}

export function createInitialGameState(): GameState {
  const today = getTodayIsoDate();
  return {
    charName: 'Ashen One',
    charTitle: 'Lv. 1 Human Deprived',
    level: 1,
    exp: 0,
    unspentStatPoints: 0,
    souls: 0,
    attackCharges: 0,
    estusFlasks: 2,
    attributes: {
      VIG: 5,
      STR: 5,
      DEX: 5,
      END: 5,
      WIL: 5,
    },
    equipped: {
      weapon: null,
      armor: null,
      helm: null,
      shield: null,
      charm: null,
      rune: null,
    },
    inventoryIds: [],
    unlockedAchievements: [],
    totalWorkoutsDone: 0,
    totalBossesDefeated: 0,
    totalStatusApplied: 0,
    totalCritsLanded: 0,
    deficitStreakDays: 0,
    lastDeficitClaimDate: null,
    workoutStreakDays: 0,
    lastWorkoutDate: null,
    activeBossId: 'boss_iudex',
    defeatedBossIds: [],
    workoutCompletions: {},
    dailyMissionClaims: {},
    dailyBountyClaimedByDate: {},
    hydrationByDate: {},
    craftingMaterials: {
      ember_herb: 1,
      sunlit_salt: 1,
      abyssal_ash: 0,
    },
    potionInventory: {
      buff_blaze_tonic: 0,
      buff_purifying_draught: 0,
      buff_ironbark_elixir: 0,
    },
    activeBattleBuff: null,
    weeklyRaid: createWeeklyRaidState(),
    shadowSnapshot: {
      capturedAt: today,
      level: 1,
      maxHp: 130,
      totalAtk: 14,
      totalDef: 4,
      critChance: 10,
    },
    shadowDuelCompletedDate: null,
    totalShadowDuelsWon: 0,
    oath30Dates: [],
    oathMilestonesClaimed: [],
    recoveryClaimedByDate: {},
    calories: {
      tdee: 2200,
      target: 1750,
      consumed: 0,
      logs: [],
    },
    weightProfile: {
      startWeightKg: 75,
      targetWeightKg: 68,
      heightCm: 170,
      age: 26,
      gender: 'male',
      activityLevel: 'sedentary',
    },
    weightLogs: [],
    activityHistory: {},
    reminder: {
      enabled: false,
      time: '17:30',
      days: [1, 2, 3, 4, 5],
      label: 'Waktunya Home Workout Pemula (10 Menit)!',
      lastTriggeredDate: null,
    },
  };
}

export interface DerivedPlayerStats {
  isEmbered: boolean;
  maxHp: number;
  maxStamina: number;
  totalAtk: number;
  totalDef: number;
  critChance: number;
  soulBonusPct: number;
  expBonusPct: number;
  streakBonusPct: number;
  primaryElement: ElementType;
  equippedItems: GameItem[];
  statusProcs: StatusEffectSpec[];
}

export function computeDerivedStats(state: GameState): DerivedPlayerStats {
  const { VIG, STR, DEX, END, WIL } = state.attributes;

  const equippedItems: GameItem[] = [];
  let gearAtk = 0;
  let gearDef = 0;
  let gearHp = 0;
  let gearCrit = 0;
  let gearSoul = 0;
  let gearExp = 0;
  const statusProcs: StatusEffectSpec[] = [];

  (Object.keys(state.equipped) as (keyof typeof state.equipped)[]).forEach((slot) => {
    const id = state.equipped[slot];
    if (!id) return;
    const item = ITEM_CATALOG.find((i) => i.id === id);
    if (item) {
      equippedItems.push(item);
      gearAtk += item.atk;
      gearDef += item.def;
      gearHp += item.hpBonus;
      gearCrit += item.critBonus;
      gearSoul += item.soulBonus;
      gearExp += item.expBonus;
      if (item.statusEffect) {
        statusProcs.push(item.statusEffect);
      }
    }
  });

  // Determine primary attack element (Weapon > Rune > Charm > physical)
  const weaponItem = state.equipped.weapon
    ? ITEM_CATALOG.find((i) => i.id === state.equipped.weapon)
    : null;
  const runeItem = state.equipped.rune
    ? ITEM_CATALOG.find((i) => i.id === state.equipped.rune)
    : null;
  const charmItem = state.equipped.charm
    ? ITEM_CATALOG.find((i) => i.id === state.equipped.charm)
    : null;

  let primaryElement: ElementType = 'physical';
  if (weaponItem && weaponItem.element !== 'physical') {
    primaryElement = weaponItem.element;
  } else if (runeItem && runeItem.element !== 'physical') {
    primaryElement = runeItem.element;
  } else if (charmItem && charmItem.element !== 'physical') {
    primaryElement = charmItem.element;
  }

  const isEmbered = state.calories.consumed <= state.calories.target;
  const streakBonusPct = getStreakBonusPct(state.workoutStreakDays || 0);
  const maxHp = 100 + VIG * 10 + gearHp;
  const maxStamina = 50 + END * 5;
  const totalAtk = STR * 2 + DEX + gearAtk;
  const totalDef = END + gearDef;
  const critChance = Math.min(85, 5 + DEX + gearCrit + (isEmbered ? 10 : 0));
  const soulBonusPct = Math.max(0, (WIL - 5) * 4 + gearSoul + (isEmbered ? 25 : 0) + streakBonusPct);
  const expBonusPct = Math.max(0, (WIL - 5) * 3 + gearExp + (isEmbered ? 15 : 0) + streakBonusPct);

  return {
    isEmbered,
    maxHp,
    maxStamina,
    totalAtk,
    totalDef,
    critChance,
    soulBonusPct,
    expBonusPct,
    streakBonusPct,
    primaryElement,
    equippedItems,
    statusProcs,
  };
}

export function applyExpGain(
  state: GameState,
  baseExp: number
): { nextState: GameState; gainedExp: number; levelsGained: number } {
  const stats = computeDerivedStats(state);
  const gainedExp = Math.round(baseExp * (1 + stats.expBonusPct / 100));

  let level = state.level;
  let exp = state.exp + gainedExp;
  let unspentStatPoints = state.unspentStatPoints;
  let levelsGained = 0;

  while (exp >= expRequiredForLevel(level)) {
    exp -= expRequiredForLevel(level);
    level += 1;
    unspentStatPoints += 2;
    levelsGained += 1;
  }

  const nextTitle =
    level >= 8
      ? 'Lord of Cinder'
      : level >= 5
      ? 'Oathsworn Knight'
      : level >= 3
      ? 'Awakened Warrior'
      : level >= 2
      ? 'Ember Initiate'
      : 'Lv. 1 Human Deprived';

  return {
    nextState: {
      ...state,
      level,
      exp,
      unspentStatPoints,
      charTitle: nextTitle,
    },
    gainedExp,
    levelsGained,
  };
}

export function getBonfireSoulCost(level: number): number {
  return Math.round(90 + (level - 1) * 70);
}

export function calculateBmrAndTdee(params: {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: 'male' | 'female';
  activityLevel: 'sedentary' | 'light' | 'moderate';
}): { bmr: number; tdee: number; beginnerDeficitTarget: number } {
  const base =
    10 * params.weightKg +
    6.25 * params.heightCm -
    5 * params.age +
    (params.gender === 'male' ? 5 : -161);
  const mult =
    params.activityLevel === 'moderate'
      ? 1.45
      : params.activityLevel === 'light'
      ? 1.32
      : 1.2;
  const bmr = Math.round(base);
  const tdee = Math.round(base * mult);
  // Safe, sustainable deficit for beginners: -350 to -450 kcal, floored at 1300 kcal
  const beginnerDeficitTarget = Math.max(1300, tdee - 400);
  return { bmr, tdee, beginnerDeficitTarget };
}

export function checkItemUnlocks(state: GameState, workoutTier?: number): string[] {
  const newItems: string[] = [];
  const tryUnlock = (id: string, condition: boolean) => {
    if (condition && !state.inventoryIds.includes(id) && !newItems.includes(id)) {
      newItems.push(id);
    }
  };

  const totalWo = state.totalWorkoutsDone;
  const today = getTodayIsoDate();
  const todayHydration = state.hydrationByDate[today] || 0;

  tryUnlock('wpn_wooden_club', totalWo >= 1);
  tryUnlock('arm_linen_tunic', totalWo >= 2);
  tryUnlock('shd_plank_buckler', totalWo >= 3);
  tryUnlock('hlm_iron_kettle', totalWo >= 5);
  tryUnlock('shd_boreal_kite', totalWo >= 8);
  tryUnlock('shd_dragon_greatshield', totalWo >= 14);
  tryUnlock('hlm_legion_cap', workoutTier !== undefined && workoutTier >= 3);

  tryUnlock('chm_ember_pendant', state.deficitStreakDays >= 1);
  tryUnlock('arm_outrider_mail', state.deficitStreakDays >= 2);
  tryUnlock('chm_crimson_chalice', state.deficitStreakDays >= 4);
  tryUnlock('run_eclipse_sigil', state.deficitStreakDays >= 7);

  tryUnlock('run_venom_sigil', todayHydration >= 6 || Object.values(state.dailyMissionClaims).some((arr) => arr.length >= 1));
  tryUnlock('run_storm_sigil', state.level >= 3 || state.weightLogs.length >= 2);
  tryUnlock('hlm_cinder_crown', state.level >= 6);

  return newItems;
}

export function evaluateNewAchievements(state: GameState): {
  newlyUnlockedIds: string[];
  bonusExp: number;
  bonusSouls: number;
} {
  const newlyUnlockedIds: string[] = [];
  let bonusExp = 0;
  let bonusSouls = 0;

  const check = (id: string, condition: boolean) => {
    if (condition && !state.unlockedAchievements.includes(id)) {
      const def = ACHIEVEMENT_CATALOG.find((a) => a.id === id);
      if (def) {
        newlyUnlockedIds.push(id);
        bonusExp += def.expReward;
        bonusSouls += def.soulsReward;
      }
    }
  };

  check('ach_first_sweat', state.totalWorkoutsDone >= 1);
  check('ach_consistent_5', state.totalWorkoutsDone >= 5);
  check('ach_deficit_1', state.deficitStreakDays >= 1);
  check('ach_deficit_3', state.deficitStreakDays >= 3);
  check('ach_first_boss', state.defeatedBossIds.includes('boss_iudex') || state.totalBossesDefeated >= 1);
  check('ach_status_master', state.totalStatusApplied >= 5 || state.totalCritsLanded >= 3);
  check('ach_collector_5', state.inventoryIds.length >= 5);
  check('ach_weight_tracker', state.weightLogs.length >= 2);

  return { newlyUnlockedIds, bonusExp, bonusSouls };
}

// =========================================================================
// TACTICAL RPG BATTLE TURN ENGINE (CRIT, ELEMENTS, POISON, BURN, FROST, BLEED, LIFESTEAL)
// =========================================================================
export type BattleActionType = 'light' | 'heavy' | 'elemental_art' | 'guard' | 'heal';

export function getElementalMultiplier(attackElement: ElementType, bossWeakness: ElementType, bossElement: ElementType): {
  mult: number;
  relation: 'weakness' | 'resist' | 'neutral';
} {
  if (attackElement === 'physical') {
    return { mult: 1.0, relation: 'neutral' };
  }
  if (attackElement === bossWeakness) {
    return { mult: 1.4, relation: 'weakness' };
  }
  if (attackElement === bossElement) {
    return { mult: 0.8, relation: 'resist' };
  }
  return { mult: 1.1, relation: 'neutral' };
}

export function createInitialBattleState(
  boss: BossDef,
  playerMaxHp: number,
  mode: 'world' | 'shadow' = 'world'
): BattleState {
  return {
    activeBossId: boss.id,
    mode,
    bossHp: boss.maxHp,
    bossMaxHp: boss.maxHp,
    bossEffects: [],
    playerHp: playerMaxHp,
    playerMaxHp,
    playerDefending: false,
    turnCount: 1,
    status: 'fighting',
    logs: [
      {
        id: `init-${Date.now()}`,
        text:
          mode === 'shadow'
            ? `Cermin Kabut retak! ${boss.name} (${boss.maxHp} HP) muncul menantang dirimu yang sekarang!`
            : `Kabut terbuka! ${boss.name} (${boss.maxHp} HP · Kelemahan: ${boss.weakness.toUpperCase()}) menghadang di depanmu.`,
        tone: 'normal',
      },
    ],
    lastActionFx: null,
  };
}

export interface BattleTurnOutcome {
  nextBattle: BattleState;
  chargesSpent: number;
  flasksSpent: number;
  appliedStatusesCount: number;
  critLanded: boolean;
  victory: boolean;
  defeat: boolean;
}

export function executeBattleTurn(
  battle: BattleState,
  playerStats: DerivedPlayerStats,
  boss: BossDef,
  action: BattleActionType,
  attackCharges: number,
  estusFlasks: number,
  rng: () => number = Math.random,
  activeBuff: BattleBuffId | null = null
): BattleTurnOutcome {
  if (battle.status === 'victory' || battle.status === 'defeat') {
    return {
      nextBattle: battle,
      chargesSpent: 0,
      flasksSpent: 0,
      appliedStatusesCount: 0,
      critLanded: false,
      victory: battle.status === 'victory',
      defeat: battle.status === 'defeat',
    };
  }

  let bossHp = battle.bossHp;
  let playerHp = battle.playerHp;
  let bossEffects: ActiveStatusEffect[] = battle.bossEffects.map((e) => ({ ...e }));
  const logs = [...battle.logs];
  let chargesSpent = 0;
  let flasksSpent = 0;
  let appliedStatusesCount = 0;
  let critLanded = false;
  let playerDefending = false;
  let fxKind: NonNullable<BattleState['lastActionFx']>['kind'] = 'slash';
  let damageText = '';
  let statusAppliedLabel = '';

  const pushLog = (text: string, tone: BattleState['logs'][0]['tone']) => {
    logs.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, text, tone });
  };

  // 1. PLAYER ACTION
  if (action === 'heal') {
    if (estusFlasks <= 0) {
      pushLog('Estus Flask habis! Selesaikan Misi Harian untuk mengisi ulang.', 'danger');
      return {
        nextBattle: { ...battle, logs },
        chargesSpent: 0,
        flasksSpent: 0,
        appliedStatusesCount: 0,
        critLanded: false,
        victory: false,
        defeat: false,
      };
    }
    flasksSpent = 1;
    const healAmount = Math.round(playerStats.maxHp * 0.45);
    playerHp = Math.min(playerStats.maxHp, playerHp + healAmount);
    fxKind = 'heal';
    damageText = `+${healAmount} HP`;
    pushLog(`Kamu meminum Estus Flask! Memulihkan +${healAmount} HP.`, 'heal');
  } else if (action === 'guard') {
    playerDefending = true;
    fxKind = 'slash';
    damageText = 'GUARD';
    pushLog('Kamu mengangkat pertahanan (Guard)! Serangan Boss berikutnya berkurang 65% & +1 Counter Strike.', 'normal');
    // Light counter jab when guarding
    const counterDmg = Math.max(4, Math.round(playerStats.totalAtk * 0.45));
    bossHp = Math.max(0, bossHp - counterDmg);
    pushLog(`Serangan balik Guard mengenai ${boss.name} sebesar ${counterDmg} DMG.`, 'normal');
  } else {
    const costMap = { light: 0, heavy: 1, elemental_art: 2 };
    const multMap = { light: 1.0, heavy: 1.85, elemental_art: 2.75 };
    const labelMap = {
      light: 'Light Strike',
      heavy: 'Heavy Cleave',
      elemental_art: 'Elemental Art',
    };

    const reqCharges = costMap[action];
    if (attackCharges < reqCharges) {
      pushLog(`Butuh ${reqCharges} Charge! Selesaikan Home Workout untuk mengisi Attack Charge.`, 'danger');
      return {
        nextBattle: { ...battle, logs },
        chargesSpent: 0,
        flasksSpent: 0,
        appliedStatusesCount: 0,
        critLanded: false,
        victory: false,
        defeat: false,
      };
    }
    chargesSpent = reqCharges;

    const buffAtkMult = activeBuff === 'buff_blaze_tonic' ? 1.25 : 1.0;
    const buffCritBonus = activeBuff === 'buff_purifying_draught' ? 20 : 0;

    const attackEl: ElementType =
      activeBuff === 'buff_blaze_tonic' && playerStats.primaryElement === 'physical'
        ? 'fire'
        : action === 'elemental_art' && playerStats.primaryElement === 'physical'
        ? 'fire'
        : playerStats.primaryElement;

    const { mult: elemMult, relation } = getElementalMultiplier(
      attackEl,
      boss.weakness,
      boss.element
    );

    const isCrit = rng() * 100 < Math.min(95, playerStats.critChance + buffCritBonus);
    critLanded = isCrit;

    let dmg = Math.round(playerStats.totalAtk * multMap[action] * elemMult * buffAtkMult);
    if (isCrit) dmg = Math.round(dmg * 1.55);
    dmg = Math.max(5, dmg);

    bossHp = Math.max(0, bossHp - dmg);
    damageText = isCrit ? `CRIT ${dmg}!` : `-${dmg}`;

    if (attackEl === 'fire') fxKind = 'fire';
    else if (attackEl === 'frost') fxKind = 'frost';
    else if (attackEl === 'poison') fxKind = 'poison';
    else if (attackEl === 'lightning') fxKind = 'lightning';
    else if (attackEl === 'shadow') fxKind = 'shadow';
    else fxKind = 'slash';

    const elemBadge =
      relation === 'weakness'
        ? ` [KELEMAHAN ${attackEl.toUpperCase()} 1.4x!]`
        : relation === 'resist'
        ? ` [Resist ${attackEl}]`
        : attackEl !== 'physical'
        ? ` [${attackEl.toUpperCase()}]`
        : '';

    pushLog(
      `${labelMap[action]}${elemBadge} menghantam ${boss.name} sebesar ${dmg} DMG${isCrit ? ' (CRITICAL HIT!)' : ''}.`,
      isCrit ? 'crit' : relation === 'weakness' ? 'element' : 'normal'
    );

    // Roll Status Effects from equipped Items (plus Elemental Art bonus chance)
    const procsToCheck: StatusEffectSpec[] = [...playerStats.statusProcs];
    if (action === 'elemental_art' && procsToCheck.length === 0) {
      procsToCheck.push({ type: 'burn', chance: 75, power: 12, duration: 2 });
    }

    procsToCheck.forEach((proc) => {
      if (proc.type === 'lifesteal') {
        const healAmt = Math.max(4, Math.round((dmg * proc.power) / 100));
        playerHp = Math.min(playerStats.maxHp, playerHp + healAmt);
        pushLog(`Lifesteal menyerap +${healAmt} HP kembali ke tubuhmu!`, 'heal');
        return;
      }

      const roll = rng() * 100;
      const bonusChance = action === 'elemental_art' ? 20 : 0;
      if (roll < proc.chance + bonusChance) {
        const existingIdx = bossEffects.findIndex((e) => e.type === proc.type);
        if (existingIdx >= 0) {
          bossEffects[existingIdx] = {
            type: proc.type,
            power: Math.max(bossEffects[existingIdx].power, proc.power),
            turnsRemaining: proc.duration,
          };
        } else {
          bossEffects.push({
            type: proc.type,
            power: proc.power,
            turnsRemaining: proc.duration,
          });
        }
        appliedStatusesCount += 1;
        statusAppliedLabel = proc.type.toUpperCase();
        pushLog(`Efek ${proc.type.toUpperCase()} aktif pada ${boss.name} (${proc.duration} giliran)!`, 'status');
      }
    });
  }

  // 2. TICK ACTIVE STATUS EFFECTS ON BOSS (POISON, BURN, BLEED, FROST)
  let bossAtkFrostReduction = 0;
  if (bossHp > 0 && bossEffects.length > 0) {
    const remainingEffects: ActiveStatusEffect[] = [];
    bossEffects.forEach((eff) => {
      if (eff.type === 'poison' || eff.type === 'burn' || eff.type === 'bleed') {
        bossHp = Math.max(0, bossHp - eff.power);
        pushLog(
          `Efek ${eff.type.toUpperCase()} melukai ${boss.name} sebesar ${eff.power} DMG.`,
          'status'
        );
      } else if (eff.type === 'frost') {
        bossAtkFrostReduction = Math.max(bossAtkFrostReduction, eff.power);
      }

      if (eff.turnsRemaining - 1 > 0) {
        remainingEffects.push({ ...eff, turnsRemaining: eff.turnsRemaining - 1 });
      }
    });
    bossEffects = remainingEffects;
  }

  // 3. CHECK BOSS DEFEAT
  if (bossHp <= 0) {
    pushLog(`${boss.name} TUMBANG! Kamu memenangkan pertarungan!`, 'victory');
    return {
      nextBattle: {
        ...battle,
        bossHp: 0,
        bossEffects: [],
        playerHp,
        playerDefending: false,
        status: 'victory',
        logs: logs.slice(0, 24),
        lastActionFx: {
          id: Date.now(),
          kind: fxKind,
          damageText,
          isCrit: critLanded,
          statusApplied: statusAppliedLabel || undefined,
        },
      },
      chargesSpent,
      flasksSpent,
      appliedStatusesCount,
      critLanded,
      victory: true,
      defeat: false,
    };
  }

  // 4. BOSS COUNTER-ATTACK
  const isBossHeavyTurn = battle.turnCount % 3 === 0;
  let bossIncoming = isBossHeavyTurn ? Math.round(boss.baseAtk * 1.35) : boss.baseAtk;
  if (bossAtkFrostReduction > 0) {
    bossIncoming = Math.round(bossIncoming * (1 - bossAtkFrostReduction / 100));
  }
  const buffDefBonus = activeBuff === 'buff_ironbark_elixir' ? 15 : 0;
  // Player Defense mitigates incoming damage
  const afterDef = Math.max(4, bossIncoming - Math.round((playerStats.totalDef + buffDefBonus) * 0.65));
  let finalBossDmg = playerDefending ? Math.max(2, Math.round(afterDef * 0.35)) : afterDef;
  if (activeBuff === 'buff_purifying_draught') {
    finalBossDmg = Math.max(2, Math.round(finalBossDmg * 0.65));
  }

  playerHp = Math.max(0, playerHp - finalBossDmg);
  pushLog(
    `${boss.name} membalas dengan ${isBossHeavyTurn ? 'Serangan Berat' : 'Serangan'} sebesar ${finalBossDmg} DMG${
      bossAtkFrostReduction > 0 ? ' (dilemahkan Frost)' : ''
    }${playerDefending ? ' (tertahan Guard!)' : ''}${
      activeBuff === 'buff_purifying_draught' ? ' (diredam Ramuan!)' : ''
    }.`,
    'danger'
  );

  if (playerHp > 0 && activeBuff === 'buff_ironbark_elixir') {
    const regenHp = 14;
    playerHp = Math.min(playerStats.maxHp, playerHp + regenHp);
    pushLog(`Ironbark Elixir memulihkan +${regenHp} HP otomatis.`, 'heal');
  }

  const isDefeat = playerHp <= 0;
  if (isDefeat) {
    pushLog('HP-mu habis! Istirahatlah di Bonfire atau tingkatkan Armor & Stats sebelum mencoba lagi.', 'danger');
  }

  return {
    nextBattle: {
      ...battle,
      bossHp,
      bossEffects,
      playerHp,
      playerDefending: false,
      turnCount: battle.turnCount + 1,
      status: isDefeat ? 'defeat' : 'fighting',
      logs: logs.slice(0, 24),
      lastActionFx: {
        id: Date.now(),
        kind: fxKind,
        damageText,
        isCrit: critLanded,
        statusApplied: statusAppliedLabel || undefined,
      },
    },
    chargesSpent,
    flasksSpent,
    appliedStatusesCount,
    critLanded,
    victory: false,
    defeat: isDefeat,
  };
}

export function getWeightTrendSummary(logs: WeightLogEntry[], startWeightKg: number, targetWeightKg: number) {
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sorted.length > 0 ? sorted[sorted.length - 1].weightKg : startWeightKg;
  const first = sorted.length > 0 ? sorted[0].weightKg : startWeightKg;
  const totalChange = Number((latest - first).toFixed(1));
  const remainingToTarget = Number((latest - targetWeightKg).toFixed(1));
  return { sorted, latest, first, totalChange, remainingToTarget };
}

export function getWorkoutSuggestionForLevel(level: number) {
  if (level <= 1) return WORKOUT_CATALOG.filter((w) => w.tier === 1);
  if (level <= 3) return WORKOUT_CATALOG.filter((w) => w.tier <= 2);
  if (level <= 5) return WORKOUT_CATALOG.filter((w) => w.tier <= 3);
  return WORKOUT_CATALOG;
}

export interface LevelEmblemMeta {
  tier: number;
  rankName: string;
  nextEvolutionLevel: number | null;
}

export function getLevelEmblemMeta(level: number): LevelEmblemMeta {
  const safeLv = Math.max(1, Math.floor(level));
  const tier = Math.min(5, Math.floor(safeLv / 5));

  const rankNames = [
    'Ashen Initiate',      // Lv. 1 - 4
    'Bronze Ember',        // Lv. 5 - 9
    'Crimson Oath',        // Lv. 10 - 14
    'Silver Vanguard',     // Lv. 15 - 19
    'Abyssal Champion',    // Lv. 20 - 24
    'Lord of Cinder',      // Lv. 25+
  ];

  const nextEvolutionLevel = tier < 5 ? (tier + 1) * 5 : null;

  return {
    tier,
    rankName: rankNames[tier],
    nextEvolutionLevel,
  };
}

// =========================================================================
// 1. WEEKLY RAID BOSS ENGINE ("CINDER RAID")
// =========================================================================
export function daysBetweenIsoDates(fromDate: string, toDate: string): number {
  const [fy, fm, fd] = fromDate.split('-').map(Number);
  const [ty, tm, td] = toDate.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.floor((toUtc - fromUtc) / 86400000);
}

export function syncWeeklyRaidForDate(
  raid: WeeklyRaidState,
  now = new Date()
): WeeklyRaidState {
  const currentWeek = getIsoWeekKey(now);
  const today = getTodayIsoDate(now);

  let next = raid.weekKey === currentWeek ? { ...raid } : createWeeklyRaidState(now);

  // Curse of Regeneration: if boss is still alive and player skipped >= 2 days, heal 15% maxHP once per day
  if (
    next.bossHp > 0 &&
    next.lastContributionDate &&
    next.regenCheckedDate !== today
  ) {
    const gap = daysBetweenIsoDates(next.lastContributionDate, today);
    if (gap >= 2) {
      const healAmt = Math.round(next.bossMaxHp * 0.15);
      next = {
        ...next,
        bossHp: Math.min(next.bossMaxHp, next.bossHp + healAmt),
        regenCheckedDate: today,
        regenEvents: next.regenEvents + 1,
      };
    } else {
      next.regenCheckedDate = today;
    }
  }

  return next;
}

export function applyWeeklyRaidDamage(
  raid: WeeklyRaidState,
  damage: number,
  today = getTodayIsoDate()
): { nextRaid: WeeklyRaidState; actualDamage: number; justDefeated: boolean } {
  const safeDamage = Math.max(0, Math.round(damage));
  if (raid.bossHp <= 0) {
    return {
      nextRaid: { ...raid, lastContributionDate: today, regenCheckedDate: today },
      actualDamage: 0,
      justDefeated: false,
    };
  }
  const nextHp = Math.max(0, raid.bossHp - safeDamage);
  const actualDamage = raid.bossHp - nextHp;
  return {
    nextRaid: {
      ...raid,
      bossHp: nextHp,
      totalDamageDealt: raid.totalDamageDealt + actualDamage,
      lastContributionDate: today,
      regenCheckedDate: today,
    },
    actualDamage,
    justDefeated: nextHp === 0 && raid.bossHp > 0,
  };
}

// =========================================================================
// 2. PHYSICAL BODY EVOLUTION IN PAPERDOLL
// =========================================================================
export function getCharacterPhysiqueStage(state: GameState): PhysiqueStageMeta {
  let chestCorePoints = 0;
  Object.entries(state.workoutCompletions || {}).forEach(([woId, count]) => {
    const def = WORKOUT_CATALOG.find((w) => w.id === woId);
    if (def && (def.targetFocus === 'chest' || def.targetFocus === 'core' || def.targetFocus === 'fat_burn')) {
      chestCorePoints += count * 2;
    } else {
      chestCorePoints += count;
    }
  });

  const weightTrend = getWeightTrendSummary(
    state.weightLogs || [],
    state.weightProfile.startWeightKg,
    state.weightProfile.targetWeightKg
  );
  const kgLost = Math.max(0, state.weightProfile.startWeightKg - weightTrend.latest);
  const levelBonus = Math.max(0, state.level - 1) * 2;
  const score = Math.round(chestCorePoints + kgLost * 3 + levelBonus);

  if (score >= 30) {
    return {
      stage: 3,
      name: 'Fisik Ksatria Sejati',
      subtitle: 'V-taper tegas, dada bidang, core terdefinisi & aura bara emas.',
      score,
      nextScoreTarget: null,
    };
  }
  if (score >= 15) {
    return {
      stage: 2,
      name: 'Tubuh Atletis & Core Kencang',
      subtitle: 'Garis dada terbentuk, pinggang ramping, lengan lebih berisi.',
      score,
      nextScoreTarget: 30,
    };
  }
  if (score >= 5) {
    return {
      stage: 1,
      name: 'Bahu & Dada Mulai Tegap',
      subtitle: 'Postur lebih tegak, otot dada & bahu mulai terangkat.',
      score,
      nextScoreTarget: 15,
    };
  }
  return {
    stage: 0,
    name: 'Tubuh Awal (Human Deprived)',
    subtitle: 'Selesaikan latihan dada/perut & catat progres berat untuk membentuk tubuh!',
    score,
    nextScoreTarget: 5,
  };
}

// =========================================================================
// 3. NUTRITION ALCHEMY & POTION CRAFTING
// =========================================================================
export function canCraftRecipe(
  materials: Record<CraftingMaterialId, number>,
  recipe: PotionRecipe
): boolean {
  return (Object.entries(recipe.costs) as [CraftingMaterialId, number][]).every(
    ([matId, req]) => (materials[matId] || 0) >= req
  );
}

export function craftPotionRecipe(
  state: GameState,
  recipeId: PotionRecipe['id']
): GameState | null {
  const recipe = POTION_RECIPES.find((r) => r.id === recipeId);
  if (!recipe || !canCraftRecipe(state.craftingMaterials, recipe)) {
    return null;
  }

  const nextMaterials = { ...state.craftingMaterials };
  (Object.entries(recipe.costs) as [CraftingMaterialId, number][]).forEach(([matId, req]) => {
    nextMaterials[matId] = Math.max(0, (nextMaterials[matId] || 0) - req);
  });

  if (recipe.isInstantEstus) {
    return {
      ...state,
      craftingMaterials: nextMaterials,
      estusFlasks: state.estusFlasks + 2,
    };
  }

  if (recipe.buffId) {
    return {
      ...state,
      craftingMaterials: nextMaterials,
      potionInventory: {
        ...state.potionInventory,
        [recipe.buffId]: (state.potionInventory[recipe.buffId] || 0) + 1,
      },
    };
  }

  return null;
}

// =========================================================================
// 4. RIVAL SHADOW / MIRROR DUEL ("HOLLOW SELF")
// =========================================================================
export function createShadowRivalBoss(state: GameState): BossDef {
  const snap = state.shadowSnapshot;
  return {
    id: 'boss_shadow_self',
    regionId: 'mirror',
    regionName: 'Cermin Refleksi Diri',
    regionSubtitle: 'Bayangan Versi Dirimu Sebelumnya',
    tierLabel: `Lv. ${snap.level} · Hollow Self`,
    name: `Hollow ${state.charName}`,
    title: 'Bayangan Masa Lalu',
    quote: '"Aku adalah dirimu yang lama—tunjukkan seberapa jauh progresmu hari ini!"',
    maxHp: Math.max(95, Math.round(snap.maxHp * 0.92)),
    baseAtk: Math.max(11, Math.round(snap.totalAtk * 0.85)),
    element: 'shadow',
    weakness: 'fire',
    rewardExp: 90,
    rewardSouls: 220,
    dropItemId: '',
    artType: 'shadow',
  };
}

// =========================================================================
// 5. 30-DAY OATH TRACKER
// =========================================================================
export function recordOathDay(oath30Dates: string[], dateIso: string): string[] {
  if (oath30Dates.includes(dateIso)) return oath30Dates;
  return [...oath30Dates, dateIso].slice(0, 30);
}

