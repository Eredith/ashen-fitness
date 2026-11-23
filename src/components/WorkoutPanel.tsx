import { useEffect, useState } from 'react';
import { CheckCircle2, Droplets, Dumbbell, Flame, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { DAILY_MISSIONS, WORKOUT_CATALOG } from '../data/gameData';
import { DailyMission, GameState } from '../types/rpg';
import { getTodayIsoDate } from '../utils/rpgEngine';
import { soundFx } from '../utils/soundFx';

interface WorkoutPanelProps {
  state: GameState;
  onCompleteWorkout: (workoutId: string) => void;
  onAddHydration: () => void;
  onClaimMission: (mission: DailyMission) => void;
}

export function WorkoutPanel({
  state,
  onCompleteWorkout,
  onAddHydration,
  onClaimMission,
}: WorkoutPanelProps) {
  const [selectedTier, setSelectedTier] = useState<number>(1);
  const [timerSec, setTimerSec] = useState<number>(40);
  const [initialSec, setInitialSec] = useState<number>(40);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [activeWorkoutName, setActiveWorkoutName] = useState<string>('Timer Latihan Bebas');

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          soundFx.playVictory();
          return 0;
        }
        if (prev <= 4) {
          soundFx.playTimerTick(true);
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const startPresetTimer = (sec: number, label = 'Timer Latihan') => {
    setIsRunning(false);
    setInitialSec(sec);
    setTimerSec(sec);
    setActiveWorkoutName(label);
    setIsRunning(true);
  };

  const today = getTodayIsoDate();
  const todayActivity = state.activityHistory[today];
  const todayWorkouts = todayActivity?.workoutsCount || 0;
  const todayHydration = state.hydrationByDate[today] || 0;
  const todayFoodLogs = state.calories.logs.filter((l) => l.date === today).length;
  const claimedToday = state.dailyMissionClaims[today] || [];

  const getMissionProgress = (m: DailyMission) => {
    if (m.type === 'workout') return todayWorkouts;
    if (m.type === 'hydration') return todayHydration;
    if (m.type === 'calorie_log') return todayFoodLogs > 0 && state.calories.consumed <= state.calories.target ? 1 : 0;
    if (m.type === 'battle') return state.totalBossesDefeated > 0 || state.totalStatusApplied > 0 ? 1 : 0;
    return 0;
  };

  const filteredWorkouts = WORKOUT_CATALOG.filter((w) => w.tier === selectedTier);
  const mins = String(Math.floor(timerSec / 60)).padStart(2, '0');
  const secs = String(timerSec % 60).padStart(2, '0');
  const timerPct = initialSec > 0 ? Math.round((timerSec / initialSec) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Row: Guided Timer + Daily Missions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Guided Beginner Workout Timer */}
        <div className="lg:col-span-5 souls-panel-gold rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#3d3326] pb-3 mb-4">
              <div>
                <p className="text-xs text-[#c99e52] font-medium">Jam Pasir Latihan</p>
                <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
                  {activeWorkoutName}
                </h2>
              </div>
              <Timer className="w-5 h-5 text-[#e26d28]" />
            </div>

            <div className="bg-[#090807] border border-[#3d3326] rounded-xl p-5 text-center">
              <div
                className="font-mono text-4xl sm:text-5xl font-bold text-[#e0d8c8] tabular-nums tracking-wider"
                data-testid="workout-timer-readout"
              >
                {mins}:{secs}
              </div>
              <div className="souls-bar-track h-2 rounded-full mt-3">
                <div
                  className="h-full bg-gradient-to-r from-[#2d6a4f] to-[#e26d28] transition-all duration-300"
                  style={{ width: `${timerPct}%` }}
                />
              </div>
              <p className="text-xs text-[#9a8f7e] mt-2">
                {timerSec === 0
                  ? 'Selesai! Tarik napas dalam dan klik "Selesaikan Latihan" di kartu gerakan.'
                  : 'Lakukan gerakan perlahan sesuai kemampuanmu—boleh berhenti sejenak jika lelah.'}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="grid grid-cols-4 gap-2">
              {[20, 30, 45, 60].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => startPresetTimer(sec, `Interval ${sec} Detik`)}
                  className="min-h-[38px] rounded-lg bg-[#14110f] hover:bg-[#1d1814] border border-[#3d3326] text-xs font-mono text-[#e0d8c8] cursor-pointer"
                >
                  {sec}s
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="flex-1 min-h-[42px] rounded-lg bg-[#e26d28]/25 hover:bg-[#e26d28]/40 border border-[#e26d28] text-[#e26d28] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isRunning ? 'Jeda' : 'Mulai Timer'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  setTimerSec(initialSec);
                }}
                aria-label="Reset timer"
                className="min-h-[42px] px-4 rounded-lg bg-[#14110f] hover:bg-[#1d1814] border border-[#3d3326] text-[#9a8f7e] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Daily Missions & Hydration */}
        <div className="lg:col-span-7 souls-panel rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3d3326] pb-3 mb-4">
              <div>
                <p className="text-xs text-[#c99e52] font-medium">Misi Harian Pemula</p>
                <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
                  Tantangan Konsistensi Hari Ini
                </h2>
              </div>
              <button
                type="button"
                onClick={onAddHydration}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-sky-950/50 hover:bg-sky-900/50 border border-sky-500/50 text-sky-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Droplets className="w-4 h-4" />
                <span>+1 Gelas Air ({todayHydration}/8)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DAILY_MISSIONS.map((m) => {
                const prog = Math.min(m.targetCount, getMissionProgress(m));
                const isReady = prog >= m.targetCount;
                const isClaimed = claimedToday.includes(m.id);

                return (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 ${
                      isClaimed
                        ? 'bg-[#090807]/60 border-emerald-700/40 opacity-80'
                        : 'bg-[#090807] border-[#3d3326]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#e0d8c8]">{m.title}</h3>
                        <span className="font-mono text-xs text-[#c99e52] tabular-nums">
                          {prog}/{m.targetCount}
                        </span>
                      </div>
                      <p className="text-xs text-[#9a8f7e] mt-1">{m.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#3d3326]/60">
                      <span className="text-[11px] font-mono text-[#c99e52]">
                        +{m.expReward} EXP · +{m.soulsReward} Souls
                        {m.flaskReward > 0 ? ` · +${m.flaskReward} Flask` : ''}
                      </span>
                      {isClaimed ? (
                        <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Diklaim
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!isReady}
                          onClick={() => onClaimMission(m)}
                          className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                            isReady
                              ? 'bg-[#c99e52] text-[#090807] hover:brightness-110 cursor-pointer'
                              : 'bg-[#1d1814] text-[#9a8f7e]/60 border border-[#3d3326] cursor-not-allowed'
                          }`}
                        >
                          {isReady ? 'Klaim Hadiah' : 'Belum Selesai'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Home Workout Library (No Equipment, Progressive) */}
      <div className="souls-panel rounded-xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#3d3326] pb-4 mb-5">
          <div>
            <p className="text-xs text-[#e26d28] font-medium">
              Home Workout Tanpa Alat · Ramah Pemula
            </p>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#e0d8c8]">
              Latihan Progresif Bertahap
            </h2>
            <p className="text-xs sm:text-sm text-[#9a8f7e] mt-1">
              Mulai dari Tier 1 jika kamu jarang berolahraga. Setiap latihan menambah EXP, Souls, Charge Battle, dan membuka item baru!
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-[#090807] p-1 rounded-xl border border-[#3d3326]">
            {[
              { tier: 1, label: 'Tier 1 · Pemula' },
              { tier: 2, label: 'Tier 2 · Konsisten' },
              { tier: 3, label: 'Tier 3 · Dasar' },
              { tier: 4, label: 'Tier 4 · Pejuang' },
            ].map((t) => (
              <button
                key={t.tier}
                type="button"
                onClick={() => setSelectedTier(t.tier)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedTier === t.tier
                    ? 'bg-[#1d1814] text-[#c99e52] border border-[#c99e52]/50'
                    : 'text-[#9a8f7e] hover:text-[#e0d8c8]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWorkouts.map((wo) => {
            const doneCount = state.workoutCompletions[wo.id] || 0;
            return (
              <article
                key={wo.id}
                className="p-4 sm:p-5 rounded-xl bg-[#090807]/95 border border-[#3d3326] hover:border-[#c99e52]/50 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs text-[#c99e52] font-medium">
                      {wo.difficultyLabel} · Fokus {wo.statFocus} · ~{wo.estimatedKcal} kkal
                    </span>
                    <span className="font-mono text-xs text-[#9a8f7e] tabular-nums">
                      Selesai: {doneCount}x
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#14110f] border border-[#3d3326] flex items-center justify-center text-[#e26d28] shrink-0">
                      <Dumbbell className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-[var(--font-display)] text-base font-bold text-[#e0d8c8]">
                        {wo.name}
                      </h3>
                      <p className="text-xs font-mono text-emerald-400">
                        Target: {wo.reps} · Istirahat {wo.restSec} detik
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#e0d8c8]/90 leading-relaxed">
                    {wo.formGuide}
                  </p>
                  <p className="text-xs font-[var(--font-lore)] italic text-[#c99e52] bg-[#14110f] border border-[#3d3326]/70 rounded-lg px-3 py-2">
                    Tips Pemula: {wo.beginnerTip}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#3d3326]/70">
                  <div className="text-xs font-mono text-[#c99e52] tabular-nums flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-[#e26d28]" />
                    <span>
                      +{wo.expReward} EXP · +{wo.soulsReward} Souls · +{wo.chargeReward} CHG
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startPresetTimer(wo.durationSec, wo.name)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#14110f] hover:bg-[#1d1814] border border-[#3d3326] text-xs font-medium text-[#e0d8c8] cursor-pointer"
                    >
                      Timer {wo.durationSec}s
                    </button>
                    <button
                      type="button"
                      onClick={() => onCompleteWorkout(wo.id)}
                      className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#2d6a4f] hover:bg-[#38805f] border border-emerald-400/40 text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      Selesaikan Latihan
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
