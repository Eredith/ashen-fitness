import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyExpGain,
  calculateBmrAndTdee,
  checkItemUnlocks,
  computeDerivedStats,
  createInitialBattleState,
  createInitialGameState,
  evaluateNewAchievements,
  executeBattleTurn,
  expRequiredForLevel,
  getLevelEmblemMeta,
  getWeightTrendSummary,
} from './rpgEngine';
import { BOSS_CATALOG } from '../data/gameData';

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
