import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyExpGain,
  applyWeeklyRaidDamage,
  calculateBmrAndTdee,
  checkItemUnlocks,
  computeDerivedStats,
  computeNextWorkoutStreak,
  craftPotionRecipe,
  createInitialBattleState,
  createInitialGameState,
  createShadowRivalBoss,
  createWeeklyRaidState,
  evaluateNewAchievements,
  executeBattleTurn,
  expRequiredForLevel,
  getCharacterPhysiqueStage,
  getLevelEmblemMeta,
  getStreakBonusPct,
  getWeightTrendSummary,
  recordOathDay,
  syncWeeklyRaidForDate,
} from './rpgEngine';
import { BOSS_CATALOG, WORKOUT_CATALOG } from '../data/gameData';

test('initial Lv. 1 character has all 5 attributes at 5 and 0 items equipped', () => {
  const state = createInitialGameState();
  assert.equal(state.level, 1);
  assert.equal(state.exp, 0);
  assert.deepEqual(state.attributes, {
    VIG: 5,
    STR: 5,
    DEX: 5,
    END: 5,
    WIL: 5,
  });
  assert.equal(state.inventoryIds.length, 0);
  Object.values(state.equipped).forEach((slotVal) => {
    assert.equal(slotVal, null);
  });

  const stats = computeDerivedStats(state);
  assert.equal(stats.maxHp, 150);
  assert.equal(stats.maxStamina, 75);
  assert.equal(stats.totalAtk, 15);
  assert.equal(stats.totalDef, 5);
  assert.equal(stats.primaryElement, 'physical');
});

test('EXP gain accumulates and levels up character with unspent stat points', () => {
  const state = createInitialGameState();
  const reqLv1 = expRequiredForLevel(1);
  assert.equal(reqLv1, 100);

  // At Lv. 1 Embered (consumed=0 <= target), expBonusPct is 15%
  const { nextState, gainedExp, levelsGained } = applyExpGain(state, 100);
  assert.equal(gainedExp, 115);
  assert.equal(levelsGained, 1);
  assert.equal(nextState.level, 2);
  assert.equal(nextState.exp, 15);
  assert.equal(nextState.unspentStatPoints, 2);
});

test('equipping items updates stats, primary element, and status procs', () => {
  const state = createInitialGameState();
  state.inventoryIds.push('wpn_ember_halberd', 'run_venom_sigil', 'arm_linen_tunic');
  state.attributes.STR = 6;
  state.equipped.weapon = 'wpn_ember_halberd';
  state.equipped.rune = 'run_venom_sigil';
  state.equipped.armor = 'arm_linen_tunic';

  const stats = computeDerivedStats(state);
  assert.equal(stats.primaryElement, 'fire');
  assert.ok(stats.totalAtk > 15);
  assert.ok(stats.totalDef > 5);
  assert.equal(stats.statusProcs.length, 2);
  assert.equal(stats.statusProcs[0].type, 'burn');
  assert.equal(stats.statusProcs[1].type, 'poison');
});

test('battle system handles critical hits, elemental weakness, poison DoT, and victory', () => {
  const state = createInitialGameState();
  state.attributes.STR = 8;
  state.inventoryIds.push('wpn_ember_halberd', 'run_venom_sigil');
  state.equipped.weapon = 'wpn_ember_halberd';
  state.equipped.rune = 'run_venom_sigil';

  const stats = computeDerivedStats(state);
  const boss = BOSS_CATALOG[0]; // Iudex: weak to fire
  const battle = createInitialBattleState(boss, stats.maxHp);

  // rng returning 0.01 guarantees crit + burn + poison procs
  const outcome = executeBattleTurn(battle, stats, boss, 'elemental_art', 3, 2, () => 0.01);
  assert.equal(outcome.chargesSpent, 2);
  assert.equal(outcome.critLanded, true);
  assert.ok(outcome.appliedStatusesCount >= 2);
  // 110 HP boss should take heavy fire-weakness crit + burn + poison damage
  assert.ok(outcome.nextBattle.bossHp < boss.maxHp);
});

test('workouts and calorie deficit unlock progressive items and achievements', () => {
  const state = createInitialGameState();
  state.totalWorkoutsDone = 1;
  state.deficitStreakDays = 1;

  const unlockedItems = checkItemUnlocks(state, 1);
  assert.ok(unlockedItems.includes('wpn_wooden_club'));
  assert.ok(unlockedItems.includes('chm_ember_pendant'));

  const achResult = evaluateNewAchievements(state);
  assert.ok(achResult.newlyUnlockedIds.includes('ach_first_sweat'));
  assert.ok(achResult.newlyUnlockedIds.includes('ach_deficit_1'));
  assert.ok(achResult.bonusExp > 0);
});

test('BMR/TDEE calculator and weight trend summary compute accurate beginner targets', () => {
  const calc = calculateBmrAndTdee({
    weightKg: 80,
    heightCm: 170,
    age: 25,
    gender: 'male',
    activityLevel: 'sedentary',
  });
  assert.ok(calc.bmr > 1600);
  assert.ok(calc.tdee > calc.bmr);
  assert.equal(calc.beginnerDeficitTarget, Math.max(1300, calc.tdee - 400));

  const trend = getWeightTrendSummary(
    [
      { id: '1', date: '2026-11-01', weightKg: 80 },
      { id: '2', date: '2026-11-15', weightKg: 78.4 },
    ],
    80,
    72
  );
  assert.equal(trend.latest, 78.4);
  assert.equal(trend.totalChange, -1.6);
  assert.equal(trend.remainingToTarget, 6.4);
});

test('progressive level emblem evolves design tier every 5 levels', () => {
  assert.equal(getLevelEmblemMeta(1).tier, 0);
  assert.equal(getLevelEmblemMeta(4).tier, 0);
  assert.equal(getLevelEmblemMeta(4).nextEvolutionLevel, 5);

  assert.equal(getLevelEmblemMeta(5).tier, 1);
  assert.equal(getLevelEmblemMeta(9).tier, 1);
  assert.equal(getLevelEmblemMeta(10).tier, 2);
  assert.equal(getLevelEmblemMeta(15).tier, 3);
  assert.equal(getLevelEmblemMeta(20).tier, 4);
  assert.equal(getLevelEmblemMeta(25).tier, 5);
  assert.equal(getLevelEmblemMeta(30).nextEvolutionLevel, null);
});

test('workout streak increments consecutively, preserves same-day, caps bonus at 50%, and chest/core catalog exists', () => {
  const today = new Date('2026-11-23T10:00:00');
  assert.equal(computeNextWorkoutStreak(null, 0, today), 1);
  assert.equal(computeNextWorkoutStreak('2026-11-23', 3, today), 3);
  assert.equal(computeNextWorkoutStreak('2026-11-22', 3, today), 4);
  assert.equal(computeNextWorkoutStreak('2026-11-20', 4, today), 1);

  assert.equal(getStreakBonusPct(0), 0);
  assert.equal(getStreakBonusPct(2), 20);
  assert.equal(getStreakBonusPct(7), 50);

  const chestWorkouts = WORKOUT_CATALOG.filter((w) => w.targetFocus === 'chest' && w.tier >= 2);
  const coreAndBurnWorkouts = WORKOUT_CATALOG.filter(
    (w) => (w.targetFocus === 'core' || w.targetFocus === 'fat_burn') && w.tier >= 2
  );
  assert.ok(chestWorkouts.length >= 5);
  assert.ok(coreAndBurnWorkouts.length >= 5);
});

test('weekly raid boss takes damage and regenerates 15% HP after 2+ days inactive', () => {
  const monday = new Date('2026-11-23T10:00:00');
  const raid = createWeeklyRaidState(monday);
  const dmgRes = applyWeeklyRaidDamage(raid, 300, '2026-11-23');
  assert.equal(dmgRes.nextRaid.bossHp, raid.bossMaxHp - 300);
  assert.equal(dmgRes.nextRaid.totalDamageDealt, 300);

  // Two days later without activity -> curse heals 15% maxHP
  const wednesday = new Date('2026-11-25T10:00:00');
  const regened = syncWeeklyRaidForDate(dmgRes.nextRaid, wednesday);
  assert.equal(regened.regenEvents, 1);
  assert.equal(
    regened.bossHp,
    Math.min(raid.bossMaxHp, raid.bossMaxHp - 300 + Math.round(raid.bossMaxHp * 0.15))
  );
});

test('physique evolution advances from stage 0 to stage 3 with chest/core workouts and fat loss', () => {
  const state = createInitialGameState();
  assert.equal(getCharacterPhysiqueStage(state).stage, 0);

  state.workoutCompletions['wo_chest_tempo_pushup'] = 4; // 8 pts -> Stage 1
  assert.equal(getCharacterPhysiqueStage(state).stage, 1);

  state.workoutCompletions['wo_belly_mountain_climber'] = 5; // +10 = 18 pts -> Stage 2
  assert.equal(getCharacterPhysiqueStage(state).stage, 2);

  state.level = 5; // +8 pts
  state.weightLogs = [{ id: 'w1', date: '2026-11-23', weightKg: 72 }]; // 3kg lost * 3 = +9 -> 35 pts -> Stage 3
  assert.equal(getCharacterPhysiqueStage(state).stage, 3);
});

test('nutrition alchemy crafts battle potions and buff boosts combat damage', () => {
  const state = createInitialGameState();
  // Initial state starts with 1 ember_herb and 1 sunlit_salt
  const crafted = craftPotionRecipe(state, 'buff_blaze_tonic');
  assert.ok(crafted);
  assert.equal(crafted.craftingMaterials.ember_herb, 0);
  assert.equal(crafted.craftingMaterials.sunlit_salt, 0);
  assert.equal(crafted.potionInventory.buff_blaze_tonic, 1);

  const stats = computeDerivedStats(crafted);
  const boss = BOSS_CATALOG[0]; // Weak to fire
  const b1 = createInitialBattleState(boss, stats.maxHp);
  const b2 = createInitialBattleState(boss, stats.maxHp);

  const noBuff = executeBattleTurn(b1, stats, boss, 'light', 0, 2, () => 0.9, null);
  const withBlaze = executeBattleTurn(b2, stats, boss, 'light', 0, 2, () => 0.9, 'buff_blaze_tonic');
  assert.ok(withBlaze.nextBattle.bossHp < noBuff.nextBattle.bossHp);
});

test('shadow rival mirror duel and 30-day oath dates track cleanly', () => {
  const state = createInitialGameState();
  state.charName = 'Ksatria';
  const shadow = createShadowRivalBoss(state);
  assert.equal(shadow.name, 'Hollow Ksatria');
  assert.equal(shadow.artType, 'shadow');

  let dates = recordOathDay([], '2026-11-23');
  dates = recordOathDay(dates, '2026-11-23'); // idempotent
  dates = recordOathDay(dates, '2026-11-24');
  assert.equal(dates.length, 2);
});


