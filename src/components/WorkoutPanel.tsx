import { useEffect, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Flame,
  Gift,
  HeartHandshake,
  Pause,
  Play,
  RotateCcw,
  Target,
  Timer,
} from 'lucide-react';
import {
  DAILY_MISSIONS,
  OATH_30_CHAPTERS,
  OATH_30_MILESTONES,
  RECOVERY_QUESTS,
  WORKOUT_CATALOG,
} from '../data/gameData';
import { DailyMission, GameState } from '../types/rpg';
import { getStreakBonusPct, getTodayIsoDate } from '../utils/rpgEngine';
import { soundFx } from '../utils/soundFx';

interface WorkoutPanelProps {
  state: GameState;
  onCompleteWorkout: (workoutId: string) => void;
  onCompleteRecovery: (recoveryId: string) => void;
  onAddHydration: () => void;
  onClaimMission: (mission: DailyMission) => void;
  onClaimDailyBounty: () => void;
  onClaimOathMilestone: (days: number) => void;
}

type WorkoutFilter = 'chest_core' | 'recovery' | 1 | 2 | 3 | 4;

export function WorkoutPanel({
  state,
  onCompleteWorkout,
  onCompleteRecovery,
  onAddHydration,
  onClaimMission,
  onClaimDailyBounty,
  onClaimOathMilestone,
}: WorkoutPanelProps) {
  const [selectedFilter, setSelectedFilter] = useState<WorkoutFilter>('chest_core');
  const [timerSec, setTimerSec] = useState<number>(45);
  const [initialSec, setInitialSec] = useState<number>(45);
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
  const bountyClaimedToday = Boolean(state.dailyBountyClaimedByDate?.[today]);
  const bountyReady = claimedToday.length >= 3 && !bountyClaimedToday;
  const streakDays = state.workoutStreakDays || 0;
  const streakBonusPct = getStreakBonusPct(streakDays);
  const oathDaysCount = state.oath30Dates?.length || 0;
  const oathMilestonesClaimed = state.oathMilestonesClaimed || [];
  const recoveryClaimedToday = Boolean(state.recoveryClaimedByDate?.[today]);

  const getMissionProgress = (m: DailyMission) => {
    if (m.type === 'workout') return todayWorkouts;
    if (m.type === 'hydration') return todayHydration;
    if (m.type === 'calorie_log') return todayFoodLogs > 0 && state.calories.consumed <= state.calories.target ? 1 : 0;
    if (m.type === 'battle') return state.totalBossesDefeated > 0 || state.totalStatusApplied > 0 ? 1 : 0;
    return 0;
  };

  const filteredWorkouts =
    selectedFilter === 'recovery'
      ? RECOVERY_QUESTS
      : selectedFilter === 'chest_core'
      ? WORKOUT_CATALOG.filter(
          (w) =>
            w.tier >= 2 &&
            (w.targetFocus === 'chest' || w.targetFocus === 'core' || w.targetFocus === 'fat_burn')
        )
      : WORKOUT_CATALOG.filter((w) => w.tier === selectedFilter);

  const mins = String(Math.floor(timerSec / 60)).padStart(2, '0');
  const secs = String(timerSec % 60).padStart(2, '0');
  const timerPct = initialSec > 0 ? Math.round((timerSec / initialSec) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Row: Guided Timer + Daily Missions, Streak & Bounty Chest */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Guided Workout Timer */}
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
                  : 'Jaga tempo gerakan tetap terkontrol agar otot dada & perut bekerja optimal.'}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="grid grid-cols-4 gap-2">
              {[25, 40, 45, 50].map((sec) => (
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

        {/* Daily Missions, Streak Api & Peti Hadiah Harian */}
        <div className="lg:col-span-7 souls-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3d3326] pb-3 mb-4">
              <div>
                <p className="text-xs text-[#c99e52] font-medium">
                  Misi &amp; Streak Harian · Api Konsistensi
                </p>
                <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
                  Tantangan Harian Pejuang
                </h2>
              </div>
              <button
                type="button"
                onClick={onAddHydration}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-sky-950/50 hover:bg-sky-900/50 border border-sky-500/50 text-sky-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Droplets className="w-4 h-4" />
                <span>+1 Gelas Air ({todayHydration}/8)</span>
              </button>
            </div>

            {/* Streak & Daily Bounty Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3.5">
              <div className="p-3 rounded-xl bg-[#090807] border border-[#3d3326] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#1a110b] border border-[#e26d28]/50 flex items-center justify-center shrink-0">
                    <Flame
                      className={`w-4 h-4 ${
                        streakDays > 0 ? 'text-[#e26d28] bonfire-flicker' : 'text-[#9a8f7e]'
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#e0d8c8] truncate">
                      Streak Api: {streakDays} Hari
                    </div>
                    <div className="text-[11px] text-[#9a8f7e] truncate">
                      {streakBonusPct > 0
                        ? `Bonus +${streakBonusPct}% EXP & Souls aktif`
                        : 'Latihan hari ini untuk nyalakan streak'}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-[#e26d28] shrink-0">
                  +{streakBonusPct}%
                </span>
              </div>

              <div
                className={`p-3 rounded-xl border flex items-center justify-between gap-2.5 ${
                  bountyClaimedToday
                    ? 'bg-[#090807]/65 border-emerald-700/40'
                    : bountyReady
                    ? 'bg-[#1b1409] border-[#c99e52]'
                    : 'bg-[#090807] border-[#3d3326]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#14110f] border border-[#c99e52]/40 flex items-center justify-center shrink-0">
                    <Gift className="w-4 h-4 text-[#c99e52]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#e0d8c8] truncate">
                      Peti Hadiah Harian ({Math.min(3, claimedToday.length)}/3)
                    </div>
                    <div className="text-[11px] text-[#c99e52] truncate">
                      +120 EXP · +250 Souls · +1 Flask
                    </div>
                  </div>
                </div>
                {bountyClaimedToday ? (
                  <span className="text-xs font-semibold text-emerald-400 shrink-0">Terbuka</span>
                ) : (
                  <button
                    type="button"
                    disabled={!bountyReady}
                    onClick={onClaimDailyBounty}
                    className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap shrink-0 ${
                      bountyReady
                        ? 'bg-[#c99e52] text-[#090807] hover:brightness-110 cursor-pointer'
                        : 'bg-[#1d1814] text-[#9a8f7e]/60 border border-[#3d3326] cursor-not-allowed'
                    }`}
                  >
                    {bountyReady ? 'Buka Peti' : `${Math.min(3, claimedToday.length)}/3 Misi`}
                  </button>
                )}
              </div>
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
                          className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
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

      {/* 30-Day Oath & Chapter Milestones */}
      <div className="souls-panel rounded-xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#3d3326] pb-3.5 mb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#14110f] border border-[#c99e52]/45 flex items-center justify-center text-[#c99e52] shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#c99e52] font-medium">
                Sumpah 30 Hari · Progres Jangka Panjang
              </p>
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
                Kronik Konsistensi Pejuang ({oathDaysCount}/30 Hari)
              </h2>
              <p className="text-xs text-[#9a8f7e] mt-0.5">
                Setiap hari kamu menyelesaikan workout atau Pemulihan (Rest Day), 1 hari sumpah terukir menuju perubahan raga penuh.
              </p>
            </div>
          </div>
          <div className="font-mono text-sm font-bold text-[#e26d28] tabular-nums shrink-0">
            {Math.round((oathDaysCount / 30) * 100)}% Selesai
          </div>
        </div>

        {/* 3 Chapters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          {OATH_30_CHAPTERS.map((ch) => {
            const isActive =
              oathDaysCount >= ch.startDay - 1 && oathDaysCount < ch.endDay;
            const isCompleted = oathDaysCount >= ch.endDay;
            return (
              <div
                key={ch.chapter}
                className={`p-3.5 rounded-xl border ${
                  isCompleted
                    ? 'bg-emerald-950/20 border-emerald-500/45'
                    : isActive
                    ? 'bg-[#17120c] border-[#c99e52]/70'
                    : 'bg-[#090807] border-[#3d3326]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#c99e52]">{ch.title}</span>
                  <span className="font-mono text-[11px] text-[#9a8f7e]">{ch.range}</span>
                </div>
                <p className="text-xs text-[#e0d8c8]/85 mt-1 leading-relaxed">{ch.goal}</p>
              </div>
            );
          })}
        </div>

        {/* Compact 30-Day Grid */}
        <div
          className="grid grid-cols-10 sm:grid-cols-15 gap-1.5 mb-4"
          data-testid="oath-30-grid"
        >
          {Array.from({ length: 30 }, (_, idx) => {
            const dayNum = idx + 1;
            const filled = dayNum <= oathDaysCount;
            return (
              <div
                key={dayNum}
                title={`Hari ${dayNum}`}
                className={`h-7 rounded-md border flex items-center justify-center font-mono text-[11px] font-bold transition-colors ${
                  filled
                    ? 'bg-[#e26d28]/25 border-[#e26d28] text-[#ffd79a]'
                    : 'bg-[#090807] border-[#3d3326] text-[#9a8f7e]/60'
                }`}
              >
                {dayNum}
              </div>
            );
          })}
        </div>

        {/* Chapter Milestones Claim Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {OATH_30_MILESTONES.map((m) => {
            const claimed = oathMilestonesClaimed.includes(m.days);
            const ready = oathDaysCount >= m.days && !claimed;
            return (
              <div
                key={m.days}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2.5 ${
                  claimed
                    ? 'bg-[#090807]/65 border-emerald-700/45'
                    : ready
                    ? 'bg-[#1b1409] border-[#c99e52]'
                    : 'bg-[#090807] border-[#3d3326]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#e0d8c8] truncate">{m.label}</div>
                  <div className="text-[11px] font-mono text-[#c99e52] truncate">
                    +{m.exp} EXP · +{m.souls} Souls · +{m.emberHerb} Herb
                  </div>
                </div>
                {claimed ? (
                  <span className="text-xs font-semibold text-emerald-400 shrink-0">Diklaim</span>
                ) : (
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => onClaimOathMilestone(m.days)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap shrink-0 ${
                      ready
                        ? 'bg-[#c99e52] text-[#090807] hover:brightness-110 cursor-pointer'
                        : 'bg-[#1d1814] text-[#9a8f7e]/60 border border-[#3d3326] cursor-not-allowed'
                    }`}
                  >
                    {ready ? 'Klaim' : `${oathDaysCount}/${m.days}`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Home Workout Library (No Equipment, Chest & Belly Fat-Burn + Tiers + Rest Day) */}
      <div className="souls-panel rounded-xl p-5 sm:p-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-[#3d3326] pb-4 mb-5">
          <div>
            <p className="text-xs text-[#e26d28] font-medium">
              Home Workout Tanpa Alat · Kalibrasi Kekuatan 10 Push-Up
            </p>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#e0d8c8]">
              Program Bakar Lemak Dada &amp; Perut
            </h2>
            <p className="text-xs sm:text-sm text-[#9a8f7e] mt-1">
              Kombinasi variasi Push-Up pembentuk dada + latihan Core/HIIT pembakar kalori tinggi. Setiap latihan memberi EXP, Souls, Charge Battle, dan Streak Api!
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-[#090807] p-1 rounded-xl border border-[#3d3326] shrink-0">
            {[
              { id: 'chest_core' as WorkoutFilter, label: 'Fokus Dada & Perut' },
              { id: 1 as WorkoutFilter, label: 'Tier 1 · Ringan' },
              { id: 2 as WorkoutFilter, label: 'Tier 2 · Dasar' },
              { id: 3 as WorkoutFilter, label: 'Tier 3 · Bentuk Dada' },
              { id: 4 as WorkoutFilter, label: 'Tier 4 · Bakar Lemak' },
              { id: 'recovery' as WorkoutFilter, label: 'Pemulihan (Rest Day)' },
            ].map((t) => (
              <button
                key={String(t.id)}
                type="button"
                onClick={() => setSelectedFilter(t.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedFilter === t.id
                    ? 'bg-[#1d1814] text-[#c99e52] border border-[#c99e52]/50'
                    : 'text-[#9a8f7e] hover:text-[#e0d8c8]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {selectedFilter === 'chest_core' && (
          <div className="mb-5 p-4 rounded-xl bg-[#0f0c0a] border border-[#e26d28]/35 flex items-start gap-3">
            <Target className="w-5 h-5 text-[#e26d28] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#e0d8c8]/90 leading-relaxed space-y-1">
              <div className="font-bold text-[#c99e52]">
                Strategi Efektif Hilangkan Lemak Dada &amp; Perut (Level 10 Push-Up):
              </div>
              <p className="text-xs text-[#9a8f7e]">
                Pilih <strong className="text-[#e0d8c8]">2 gerakan Dada</strong> (misal Tempo Push-Up + Decline/Wide Push-Up) +{' '}
                <strong className="text-[#e0d8c8]">2 gerakan Perut &amp; HIIT</strong> (Mountain Climbers, Leg Raises, atau Burpee Push-Up) setiap sesi, lalu jaga{' '}
                <strong className="text-[#e26d28]">Defisit Kalori (status Embered)</strong> agar lapisan lemak di dada &amp; perut susut merata sementara ototnya kencang.
              </p>
            </div>
          </div>
        )}

        {selectedFilter === 'recovery' && (
          <div className="mb-5 p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/40 flex items-start gap-3">
            <HeartHandshake className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#e0d8c8]/90 leading-relaxed space-y-1">
              <div className="font-bold text-emerald-300">
                Quest Pemulihan Aktif (Rest Day — 1x Klaim Hadiah per Hari)
              </div>
              <p className="text-xs text-[#9a8f7e]">
                Otot dada &amp; perut justru tumbuh saat istirahat! Jika badan masih pegal (DOMS), pilih salah satu peregangan ringan di bawah ini untuk menjaga{' '}
                <strong className="text-[#e0d8c8]">Streak Api</strong>, menambah{' '}
                <strong className="text-[#e0d8c8]">+1 Hari Sumpah 30 Hari</strong>, dan memperoleh{' '}
                <strong className="text-sky-300">+1 Sunlit Salt</strong> tanpa membebani otot.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWorkouts.map((wo) => {
            const isRecovery = selectedFilter === 'recovery';
            const doneCount = state.workoutCompletions[wo.id] || 0;
            return (
              <article
                key={wo.id}
                className="p-4 sm:p-5 rounded-xl bg-[#090807]/95 border border-[#3d3326] hover:border-[#c99e52]/50 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs text-[#c99e52] font-medium">
                      {wo.bodyAreaLabel || wo.difficultyLabel} · Fokus {wo.statFocus} · ~{wo.estimatedKcal} kkal
                    </span>
                    <span className="font-mono text-xs text-[#9a8f7e] tabular-nums shrink-0">
                      {isRecovery
                        ? recoveryClaimedToday
                          ? 'Klaim Harian Selesai'
                          : '1x / Hari'
                        : `Selesai: ${doneCount}x`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#14110f] border border-[#3d3326] flex items-center justify-center text-[#e26d28] shrink-0">
                      {isRecovery ? (
                        <HeartHandshake className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Dumbbell className="w-4 h-4" />
                      )}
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
                    Tips Teknik: {wo.beginnerTip}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#3d3326]/70">
                  <div className="text-xs font-mono text-[#c99e52] tabular-nums flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-[#e26d28]" />
                    <span>
                      +{wo.expReward} EXP · +{wo.soulsReward} Souls · +{wo.chargeReward} CHG
                      {isRecovery ? ' · +1 Salt' : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startPresetTimer(wo.durationSec, wo.name)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#14110f] hover:bg-[#1d1814] border border-[#3d3326] text-xs font-medium text-[#e0d8c8] cursor-pointer whitespace-nowrap"
                    >
                      Timer {wo.durationSec}s
                    </button>
                    {isRecovery ? (
                      <button
                        type="button"
                        disabled={recoveryClaimedToday}
                        onClick={() => onCompleteRecovery(wo.id)}
                        className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                          recoveryClaimedToday
                            ? 'bg-[#1d1814] text-emerald-400 border border-emerald-700/45 cursor-not-allowed'
                            : 'bg-emerald-700 hover:bg-emerald-600 border border-emerald-400/40 text-white cursor-pointer'
                        }`}
                      >
                        {recoveryClaimedToday ? 'Pemulihan Selesai' : 'Catat Rest Day'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCompleteWorkout(wo.id)}
                        className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#2d6a4f] hover:bg-[#38805f] border border-emerald-400/40 text-white text-xs font-bold cursor-pointer transition-colors whitespace-nowrap"
                      >
                        Selesaikan Latihan
                      </button>
                    )}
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
