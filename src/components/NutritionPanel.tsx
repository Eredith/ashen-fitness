import { FormEvent, useState } from 'react';
import { Calculator, Flame, FlaskConical, Lightbulb, Plus, Trash2, Utensils } from 'lucide-react';
import {
  CRAFTING_MATERIALS_META,
  INDONESIAN_MEALS,
  NUTRITION_TIPS,
  POTION_RECIPES,
} from '../data/gameData';
import { CraftingMaterialId, GameState, IndonesianMeal, PotionRecipeId } from '../types/rpg';
import { calculateBmrAndTdee, canCraftRecipe } from '../utils/rpgEngine';

interface NutritionPanelProps {
  state: GameState;
  onLogFood: (name: string, kcal: number, protein: number) => void;
  onRemoveFood: (id: string) => void;
  onResetDailyCalories: () => void;
  onClaimDeficitDay: () => void;
  onApplyCalculatedTarget: (tdee: number, target: number) => void;
  onCraftPotion: (recipeId: PotionRecipeId) => void;
}

export function NutritionPanel({
  state,
  onLogFood,
  onRemoveFood,
  onResetDailyCalories,
  onClaimDeficitDay,
  onApplyCalculatedTarget,
  onCraftPotion,
}: NutritionPanelProps) {
  const [mealFilter, setMealFilter] = useState<'all' | IndonesianMeal['category']>('all');
  const [customName, setCustomName] = useState('');
  const [customKcal, setCustomKcal] = useState('');
  const [customProtein, setCustomProtein] = useState('15');

  // Beginner TDEE Calculator state
  const [calcWeight, setCalcWeight] = useState(String(state.weightProfile.startWeightKg));
  const [calcHeight, setCalcHeight] = useState(String(state.weightProfile.heightCm));
  const [calcAge, setCalcAge] = useState(String(state.weightProfile.age));
  const [calcGender, setCalcGender] = useState<'male' | 'female'>(state.weightProfile.gender);
  const [calcActivity, setCalcActivity] = useState<'sedentary' | 'light' | 'moderate'>(
    state.weightProfile.activityLevel
  );

  const calcResult = calculateBmrAndTdee({
    weightKg: Number(calcWeight) || 70,
    heightCm: Number(calcHeight) || 170,
    age: Number(calcAge) || 25,
    gender: calcGender,
    activityLevel: calcActivity,
  });

  const calRemaining = state.calories.target - state.calories.consumed;
  const calPct = Math.min(
    100,
    Math.round((state.calories.consumed / Math.max(1, state.calories.target)) * 100)
  );
  const isEmbered = calRemaining >= 0;

  const filteredMeals =
    mealFilter === 'all'
      ? INDONESIAN_MEALS
      : INDONESIAN_MEALS.filter((m) => m.category === mealFilter);

  const handleCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    const kcal = parseInt(customKcal, 10);
    const prot = parseInt(customProtein, 10) || 0;
    if (!customName.trim() || isNaN(kcal) || kcal <= 0) return;
    onLogFood(customName.trim(), kcal, prot);
    setCustomName('');
    setCustomKcal('');
  };

  return (
    <div className="space-y-6">
      {/* Top Split: Daily Deficit Status + Beginner TDEE Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Calorie Tracker */}
        <div className="lg:col-span-7 souls-panel-gold rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3d3326] pb-3 mb-4">
              <div>
                <p className="text-xs text-[#e26d28] font-medium">Defisit Kalori Harian</p>
                <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
                  Status Bara Nutrisi (Embered vs Hollowing)
                </h2>
              </div>
              <span className="text-xs font-mono text-[#c99e52]">
                Streak Defisit: <strong>{state.deficitStreakDays} Hari</strong>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center font-mono tabular-nums mb-4">
              <div className="bg-[#090807] border border-[#3d3326] rounded-lg p-3">
                <div className="text-[10px] text-[#9a8f7e]">TDEE HARIAN</div>
                <div className="text-base sm:text-lg font-bold text-[#e0d8c8]">
                  {state.calories.tdee.toLocaleString()}
                </div>
                <div className="text-[10px] text-[#9a8f7e]">kkal</div>
              </div>
              <div className="bg-[#090807] border border-[#c99e52]/40 rounded-lg p-3">
                <div className="text-[10px] text-[#c99e52]">TARGET DEFISIT</div>
                <div className="text-base sm:text-lg font-bold text-[#c99e52]">
                  {state.calories.target.toLocaleString()}
                </div>
                <div className="text-[10px] text-emerald-400">
                  -{Math.max(0, state.calories.tdee - state.calories.target)} kkal
                </div>
              </div>
              <div className="bg-[#090807] border border-[#3d3326] rounded-lg p-3">
                <div className="text-[10px] text-[#9a8f7e]">MASUK HARI INI</div>
                <div
                  data-testid="calories-consumed-val"
                  className="text-base sm:text-lg font-bold text-[#e26d28]"
                >
                  {state.calories.consumed.toLocaleString()}
                </div>
                <div className="text-[10px] text-[#9a8f7e]">kkal</div>
              </div>
            </div>

            <div className="bg-[#090807] border border-[#3d3326] rounded-xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <span className={isEmbered ? 'text-[#e26d28]' : 'text-red-400'}>
                  {isEmbered
                    ? 'EMBERED · Defisit Terjaga (+15% EXP & +25% Souls)'
                    : 'HOLLOWING · Melebihi Target Hari Ini'}
                </span>
                <span className="font-mono tabular-nums text-[#e0d8c8]">
                  {isEmbered
                    ? `Sisa Jatah: ${calRemaining.toLocaleString()} kkal`
                    : `Kelebihan: +${Math.abs(calRemaining).toLocaleString()} kkal`}
                </span>
              </div>
              <div className="souls-bar-track h-3.5 rounded">
                <div
                  className={`h-full transition-all duration-300 ${
                    isEmbered
                      ? 'bg-gradient-to-r from-[#e26d28] to-[#c99e52]'
                      : 'bg-gradient-to-r from-[#8c241b] to-red-500'
                  }`}
                  style={{ width: `${calPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Custom Entry + Claim Deficit Day */}
          <div className="space-y-3">
            <form onSubmit={handleCustomSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Catat makanan lain (mis. Soto Ayam Tanpa Santan)"
                aria-label="Nama makanan kustom"
                className="flex-1 min-h-[40px] bg-[#090807] border border-[#3d3326] focus:border-[#c99e52] rounded-lg px-3 text-xs sm:text-sm text-[#e0d8c8] outline-none"
              />
              <input
                type="number"
                required
                min={1}
                max={4000}
                value={customKcal}
                onChange={(e) => setCustomKcal(e.target.value)}
                placeholder="Kalori"
                aria-label="Kalori dalam kkal"
                className="w-full sm:w-24 min-h-[40px] bg-[#090807] border border-[#3d3326] focus:border-[#c99e52] rounded-lg px-3 text-xs sm:text-sm text-[#e0d8c8] outline-none"
              />
              <input
                type="number"
                min={0}
                max={300}
                value={customProtein}
                onChange={(e) => setCustomProtein(e.target.value)}
                placeholder="Prot (g)"
                aria-label="Protein gram"
                className="w-full sm:w-20 min-h-[40px] bg-[#090807] border border-[#3d3326] focus:border-[#c99e52] rounded-lg px-3 text-xs sm:text-sm text-[#e0d8c8] outline-none"
              />
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-lg bg-[#e26d28]/25 hover:bg-[#e26d28]/40 border border-[#e26d28] text-[#e26d28] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Catat</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#3d3326]/70">
              <button
                type="button"
                onClick={onClaimDeficitDay}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#c99e52] hover:brightness-110 text-[#090807] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <Flame className="w-4 h-4" />
                <span>Selesaikan Hari Defisit (+Item & EXP)</span>
              </button>
              <button
                type="button"
                onClick={onResetDailyCalories}
                className="text-xs text-[#9a8f7e] hover:text-red-400 underline cursor-pointer"
              >
                Reset Log Hari Ini
              </button>
            </div>
          </div>

          {/* Logged Food List */}
          <div className="pt-2 border-t border-[#3d3326]/60">
            <h3 className="text-xs font-semibold text-[#9a8f7e] mb-2">
              Riwayat Asupan Hari Ini ({state.calories.logs.length} entri)
            </h3>
            {state.calories.logs.length === 0 ? (
              <p className="text-xs italic text-[#9a8f7e]">
                Belum ada makanan yang dicatat. Pilih menu Indonesia di bawah atau catat manual.
              </p>
            ) : (
              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                {state.calories.logs.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-2 bg-[#090807] border border-[#3d3326] rounded-lg px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-[#9a8f7e] mr-2">[{entry.time}]</span>
                      <span className="text-[#e0d8c8] font-medium">{entry.name}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono">
                      <span className="text-[#c99e52] font-bold">{entry.kcal} kkal</span>
                      <button
                        type="button"
                        onClick={() => onRemoveFood(entry.id)}
                        aria-label={`Hapus ${entry.name}`}
                        className="text-[#9a8f7e] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Beginner Safe Deficit Calculator */}
        <div className="lg:col-span-5 souls-panel rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 border-b border-[#3d3326] pb-3 mb-4">
              <Calculator className="w-5 h-5 text-[#c99e52]" />
              <div>
                <h2 className="font-[var(--font-display)] text-base font-bold text-[#e0d8c8]">
                  Kalkulator Target Defisit Aman
                </h2>
                <p className="text-xs text-[#9a8f7e]">
                  Defisit ringan -400 kkal agar pemula tidak cepat lemas atau menyerah.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#9a8f7e] block">Berat (kg)</span>
                <input
                  type="number"
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(e.target.value)}
                  className="w-full min-h-[38px] bg-[#090807] border border-[#3d3326] rounded-lg px-3 text-[#e0d8c8]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#9a8f7e] block">Tinggi (cm)</span>
                <input
                  type="number"
                  value={calcHeight}
                  onChange={(e) => setCalcHeight(e.target.value)}
                  className="w-full min-h-[38px] bg-[#090807] border border-[#3d3326] rounded-lg px-3 text-[#e0d8c8]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#9a8f7e] block">Usia (tahun)</span>
                <input
                  type="number"
                  value={calcAge}
                  onChange={(e) => setCalcAge(e.target.value)}
                  className="w-full min-h-[38px] bg-[#090807] border border-[#3d3326] rounded-lg px-3 text-[#e0d8c8]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#9a8f7e] block">Jenis Kelamin</span>
                <select
                  value={calcGender}
                  onChange={(e) => setCalcGender(e.target.value as 'male' | 'female')}
                  className="w-full min-h-[38px] bg-[#090807] border border-[#3d3326] rounded-lg px-3 text-[#e0d8c8]"
                >
                  <option value="male">Pria</option>
                  <option value="female">Wanita</option>
                </select>
              </label>
              <label className="col-span-2 space-y-1">
                <span className="text-[#9a8f7e] block">Aktivitas Harian</span>
                <select
                  value={calcActivity}
                  onChange={(e) =>
                    setCalcActivity(e.target.value as 'sedentary' | 'light' | 'moderate')
                  }
                  className="w-full min-h-[38px] bg-[#090807] border border-[#3d3326] rounded-lg px-3 text-[#e0d8c8]"
                >
                  <option value="sedentary">Jarang Olahraga / Kerja Duduk</option>
                  <option value="light">Aktivitas Ringan (1-3x workout/minggu)</option>
                  <option value="moderate">Aktivitas Sedang (3-5x workout/minggu)</option>
                </select>
              </label>
            </div>
          </div>

          <div className="bg-[#090807] border border-[#3d3326] rounded-xl p-4 space-y-2.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-[#9a8f7e]">Estimasi TDEE:</span>
              <span className="text-[#e0d8c8] font-bold">{calcResult.tdee} kkal/hari</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-[#c99e52]">Rekomendasi Target Defisit:</span>
              <span className="text-[#c99e52] font-bold">
                {calcResult.beginnerDeficitTarget} kkal/hari
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onApplyCalculatedTarget(calcResult.tdee, calcResult.beginnerDeficitTarget)
              }
              className="w-full min-h-[38px] rounded-lg bg-[#1d1814] hover:bg-[#3d3326]/60 border border-[#c99e52]/60 text-[#c99e52] text-xs font-bold cursor-pointer"
            >
              Terapkan Target Ini ke Kitab Kalori
            </button>
          </div>
        </div>
      </div>

      {/* Indonesian Meal Recommendations */}
      <div className="souls-panel rounded-xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#3d3326] pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <Utensils className="w-5 h-5 text-[#c99e52]" />
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
                Rekomendasi Menu Makanan Indonesia (Ramah Defisit Kalori)
              </h2>
              <p className="text-xs text-[#9a8f7e]">
                Menu lokal praktis yang mudah ditemukan atau dimasak di rumah—klik untuk langsung mencatat asupanmu.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'sarapan', label: 'Sarapan' },
              { id: 'siang', label: 'Makan Siang' },
              { id: 'malam', label: 'Makan Malam' },
              { id: 'camilan', label: 'Camilan' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setMealFilter(cat.id as typeof mealFilter)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  mealFilter === cat.id
                    ? 'bg-[#1d1814] text-[#c99e52] border border-[#c99e52]/60'
                    : 'bg-[#090807] text-[#9a8f7e] border border-[#3d3326]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMeals.map((meal) => (
            <article
              key={meal.id}
              className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                meal.isTreatWarning
                  ? 'bg-[#1a0f0f] border-[#8c241b]/60'
                  : 'bg-[#090807] border-[#3d3326] hover:border-[#c99e52]/50'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="uppercase text-[#c99e52]">{meal.category}</span>
                  <span
                    className={`font-bold ${
                      meal.isTreatWarning ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {meal.kcal} kkal
                  </span>
                </div>
                <h3 className="font-[var(--font-display)] text-sm font-bold text-[#e0d8c8]">
                  {meal.name}
                </h3>
                <p className="text-[11px] font-mono text-[#9a8f7e]">
                  P: {meal.protein}g · K: {meal.carbs}g · L: {meal.fat}g · {meal.portionNote}
                </p>
                <p className="text-xs text-[#e0d8c8]/85 leading-relaxed">{meal.benefit}</p>
              </div>

              <button
                type="button"
                onClick={() => onLogFood(meal.name, meal.kcal, meal.protein)}
                className={`w-full min-h-[36px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  meal.isTreatWarning
                    ? 'bg-[#2a1414] hover:bg-[#3d1c1c] text-red-300 border border-[#8c241b]'
                    : 'bg-[#1d1814] hover:bg-[#c99e52]/20 text-[#c99e52] border border-[#c99e52]/40'
                }`}
              >
                + Catat Menu Ini ({meal.kcal} kkal)
              </button>
            </article>
          ))}
        </div>
      </div>

      {/* Nutrition Alchemy & Battle Potion Crafting */}
      <div className="souls-panel-gold rounded-xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#3d3326] pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="w-5 h-5 text-[#e26d28]" />
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
                Alkimia Nutrisi &amp; Racik Ramuan Battle
              </h2>
              <p className="text-xs text-[#9a8f7e]">
                Mencatat makanan berprotein (≥12g), minum air, dan workout memberimu bahan untuk meracik buff tempur di Arena!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums">
            {(['ember_herb', 'sunlit_salt', 'abyssal_ash'] as CraftingMaterialId[]).map((matId) => {
              const meta = CRAFTING_MATERIALS_META[matId];
              return (
                <div key={matId} className="flex items-center gap-1.5" title={meta.sourceHint}>
                  <span className={meta.color}>{meta.name}:</span>
                  <strong className="text-[#e0d8c8]">{state.craftingMaterials?.[matId] || 0}</strong>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {POTION_RECIPES.map((recipe) => {
            const mats = state.craftingMaterials || { ember_herb: 0, sunlit_salt: 0, abyssal_ash: 0 };
            const canCraft = canCraftRecipe(mats, recipe);
            const ownedCount = recipe.isInstantEstus
              ? state.estusFlasks
              : recipe.buffId
              ? state.potionInventory?.[recipe.buffId] || 0
              : 0;

            return (
              <article
                key={recipe.id}
                className="p-4 rounded-xl bg-[#090807] border border-[#3d3326] flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#c99e52]">
                      {recipe.isInstantEstus ? 'Stok Flask' : 'Di Tas'}
                    </span>
                    <span className="text-[#e0d8c8] font-bold">{ownedCount}x</span>
                  </div>
                  <h3 className="font-[var(--font-display)] text-sm font-bold text-[#e0d8c8]">
                    {recipe.name}
                  </h3>
                  <p className="text-xs text-[#9a8f7e] leading-relaxed">{recipe.description}</p>
                  <p className="text-[11px] font-mono text-emerald-400">{recipe.effectSummary}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#3d3326]/70">
                  <div className="text-[11px] font-mono text-[#9a8f7e]">
                    Bahan:{' '}
                    {(Object.entries(recipe.costs) as [CraftingMaterialId, number][])
                      .map(([matId, req]) => `${req} ${CRAFTING_MATERIALS_META[matId].name}`)
                      .join(' + ')}
                  </div>
                  <button
                    type="button"
                    disabled={!canCraft}
                    onClick={() => onCraftPotion(recipe.id)}
                    className={`w-full min-h-[38px] rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                      canCraft
                        ? 'bg-[#c99e52] hover:brightness-110 text-[#090807] cursor-pointer'
                        : 'bg-[#14110f] text-[#9a8f7e]/60 border border-[#3d3326] cursor-not-allowed'
                    }`}
                  >
                    {canCraft ? 'Racik Ramuan' : 'Bahan Belum Cukup'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Beginner Nutrition & Motivation Tips */}
      <div className="souls-panel rounded-xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5 border-b border-[#3d3326] pb-3 mb-4">
          <Lightbulb className="w-5 h-5 text-[#e26d28]" />
          <div>
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
              Panduan Nutrisi & Motivasi Selama Masa Transisi Pemula
            </h2>
            <p className="text-xs text-[#9a8f7e]">
              Perubahan kecil yang dilakukan terus-menerus selalu mengalahkan diet ekstrem yang hanya bertahan 3 hari.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {NUTRITION_TIPS.map((tip) => (
            <div
              key={tip.id}
              className="p-4 rounded-xl bg-[#090807] border border-[#3d3326] space-y-2"
            >
              <div className="text-[10px] font-mono uppercase text-[#e26d28]">
                {tip.category.replace('_', ' ')}
              </div>
              <h3 className="font-[var(--font-display)] text-sm font-bold text-[#e0d8c8]">
                {tip.title}
              </h3>
              <p className="text-xs text-[#9a8f7e] leading-relaxed">{tip.summary}</p>
              <p className="text-xs font-[var(--font-lore)] italic text-[#c99e52] pt-1 border-t border-[#3d3326]/60">
                Langkah Hari Ini: {tip.actionableStep}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
