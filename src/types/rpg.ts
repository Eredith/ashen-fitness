export type AttributeKey = 'VIG' | 'STR' | 'DEX' | 'END' | 'WIL';

export type EquipSlot = 'weapon' | 'armor' | 'helm' | 'shield' | 'charm' | 'rune';

export type ElementType = 'physical' | 'fire' | 'frost' | 'poison' | 'lightning' | 'shadow';

export type StatusEffectType = 'poison' | 'burn' | 'frost' | 'bleed' | 'lifesteal';

export interface StatusEffectSpec {
  type: StatusEffectType;
  chance: number; // 0-100 percentage
  power: number; // damage per turn or % reduction / heal
  duration: number; // turns
}

export interface GameItem {
  id: string;
  name: string;
  slot: EquipSlot;
  tier: 1 | 2 | 3 | 4;
  tierLabel: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  visualStyle: string;
  element: ElementType;
  atk: number;
  def: number;
  hpBonus: number;
  critBonus: number;
  soulBonus: number;
  expBonus: number;
  reqStat: AttributeKey;
  reqVal: number;
  statusEffect?: StatusEffectSpec;
  unlockHint: string;
  lore: string;
}

export interface ActiveStatusEffect {
  type: StatusEffectType;
  power: number;
  turnsRemaining: number;
}

export type WorkoutTargetFocus = 'chest' | 'core' | 'fat_burn' | 'full_body' | 'recovery';

export interface WorkoutExercise {
  id: string;
  tier: 1 | 2 | 3 | 4;
  tierName: string;
  name: string;
  reps: string;
  durationSec: number;
  restSec: number;
  statFocus: AttributeKey;
  targetFocus?: WorkoutTargetFocus;
  bodyAreaLabel?: string;
  difficultyLabel: string;
  estimatedKcal: number;
  expReward: number;
  soulsReward: number;
  chargeReward: number;
  formGuide: string;
  beginnerTip: string;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  type: 'workout' | 'calorie_log' | 'hydration' | 'battle' | 'weight';
  targetCount: number;
  expReward: number;
  soulsReward: number;
  flaskReward: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  badgeName: string;
  description: string;
  category: 'fitness' | 'nutrition' | 'combat' | 'collection';
  rarity: 'bronze' | 'silver' | 'gold' | 'ember';
  expReward: number;
  soulsReward: number;
  iconKey: string;
}

export interface BossDef {
  id: string;
  regionId: string;
  regionName: string;
  regionSubtitle: string;
  tierLabel: string;
  name: string;
  title: string;
  quote: string;
  maxHp: number;
  baseAtk: number;
  element: ElementType;
  weakness: ElementType;
  rewardExp: number;
  rewardSouls: number;
  dropItemId: string;
  artType: 'iudex' | 'vordt' | 'watchers' | 'pontiff' | 'cinder' | 'raid' | 'shadow';
}

export type CraftingMaterialId = 'ember_herb' | 'sunlit_salt' | 'abyssal_ash';

export type BattleBuffId = 'buff_blaze_tonic' | 'buff_purifying_draught' | 'buff_ironbark_elixir';

export type PotionRecipeId = BattleBuffId | 'potion_estus_brew';

export interface PotionRecipe {
  id: PotionRecipeId;
  name: string;
  description: string;
  effectSummary: string;
  costs: Partial<Record<CraftingMaterialId, number>>;
  isInstantEstus?: boolean;
  buffId?: BattleBuffId;
}

export interface WeeklyRaidBossTemplate {
  id: string;
  name: string;
  title: string;
  curseDescription: string;
  maxHp: number;
  weakness: ElementType;
  rewardExp: number;
  rewardSouls: number;
}

export interface WeeklyRaidState {
  weekKey: string;
  bossId: string;
  bossName: string;
  bossTitle: string;
  bossMaxHp: number;
  bossHp: number;
  totalDamageDealt: number;
  lastContributionDate: string | null;
  regenCheckedDate: string | null;
  rewardClaimed: boolean;
  regenEvents: number;
}

export interface ShadowSnapshot {
  capturedAt: string;
  level: number;
  maxHp: number;
  totalAtk: number;
  totalDef: number;
  critChance: number;
}

export interface PhysiqueStageMeta {
  stage: 0 | 1 | 2 | 3;
  name: string;
  subtitle: string;
  score: number;
  nextScoreTarget: number | null;
}

export interface IndonesianMeal {
  id: string;
  name: string;
  category: 'sarapan' | 'siang' | 'malam' | 'camilan';
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  portionNote: string;
  benefit: string;
  isTreatWarning?: boolean;
}

export interface NutritionTip {
  id: string;
  title: string;
  summary: string;
  actionableStep: string;
  category: 'pola_makan' | 'hidrasi' | 'mindset' | 'pemulihan';
}

export interface FoodLogEntry {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  time: string;
  date: string; // YYYY-MM-DD
}

export interface WeightLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  waistCm?: number;
  note?: string;
}

export interface DailyActivityRecord {
  date: string; // YYYY-MM-DD
  workoutsCount: number;
  expEarned: number;
  kcalConsumed: number;
  kcalTarget: number;
  hydrationGlasses: number;
}

export interface ReminderSettings {
  enabled: boolean;
  time: string; // HH:mm
  days: number[]; // 0=Sun..6=Sat
  label: string;
  lastTriggeredDate: string | null;
}

export interface BattleCombatLog {
  id: string;
  text: string;
  tone: 'normal' | 'crit' | 'element' | 'status' | 'danger' | 'victory' | 'heal';
}

export interface BattleState {
  activeBossId: string;
  mode?: 'world' | 'shadow';
  bossHp: number;
  bossMaxHp: number;
  bossEffects: ActiveStatusEffect[];
  playerHp: number;
  playerMaxHp: number;
  playerDefending: boolean;
  turnCount: number;
  status: 'ready' | 'fighting' | 'victory' | 'defeat';
  logs: BattleCombatLog[];
  lastActionFx: {
    id: number;
    kind: 'slash' | 'fire' | 'frost' | 'poison' | 'lightning' | 'shadow' | 'heal' | 'boss_hit';
    damageText?: string;
    isCrit?: boolean;
    statusApplied?: string;
  } | null;
}

export interface GameState {
  charName: string;
  charTitle: string;
  level: number;
  exp: number;
  unspentStatPoints: number;
  souls: number;
  attackCharges: number;
  estusFlasks: number;
  attributes: Record<AttributeKey, number>;
  equipped: Record<EquipSlot, string | null>;
  inventoryIds: string[];
  unlockedAchievements: string[];
  totalWorkoutsDone: number;
  totalBossesDefeated: number;
  totalStatusApplied: number;
  totalCritsLanded: number;
  deficitStreakDays: number;
  lastDeficitClaimDate: string | null;
  workoutStreakDays: number;
  lastWorkoutDate: string | null;
  activeBossId: string;
  defeatedBossIds: string[];
  workoutCompletions: Record<string, number>;
  dailyMissionClaims: Record<string, string[]>; // date -> missionId[]
  dailyBountyClaimedByDate: Record<string, boolean>;
  hydrationByDate: Record<string, number>;
  craftingMaterials: Record<CraftingMaterialId, number>;
  potionInventory: Record<BattleBuffId, number>;
  activeBattleBuff: BattleBuffId | null;
  weeklyRaid: WeeklyRaidState;
  shadowSnapshot: ShadowSnapshot;
  shadowDuelCompletedDate: string | null;
  totalShadowDuelsWon: number;
  oath30Dates: string[];
  oathMilestonesClaimed: number[];
  recoveryClaimedByDate: Record<string, boolean>;
  calories: {
    tdee: number;
    target: number;
    consumed: number;
    logs: FoodLogEntry[];
  };
  weightProfile: {
    startWeightKg: number;
    targetWeightKg: number;
    heightCm: number;
    age: number;
    gender: 'male' | 'female';
    activityLevel: 'sedentary' | 'light' | 'moderate';
  };
  weightLogs: WeightLogEntry[];
  activityHistory: Record<string, DailyActivityRecord>;
  reminder: ReminderSettings;
}
