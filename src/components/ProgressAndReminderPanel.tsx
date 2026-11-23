import { FormEvent, useState } from 'react';
import { Bell, BellRing, Calendar, CheckCircle2, Scale, TrendingDown } from 'lucide-react';
import { GameState, ReminderSettings } from '../types/rpg';
import {
  getLast7DaysDates,
  getTodayIsoDate,
  getWeightTrendSummary,
} from '../utils/rpgEngine';

interface ProgressAndReminderPanelProps {
  state: GameState;
  onAddWeightLog: (weightKg: number, waistCm?: number, note?: string) => void;
  onUpdateTargetWeight: (targetKg: number) => void;
  onUpdateReminder: (next: ReminderSettings) => void;
  onTestReminder: () => void;
}

const DAY_LABELS = [
  { idx: 1, short: 'Sen' },
  { idx: 2, short: 'Sel' },
  { idx: 3, short: 'Rab' },
  { idx: 4, short: 'Kam' },
  { idx: 5, short: 'Jum' },
  { idx: 6, short: 'Sab' },
  { idx: 0, short: 'Min' },
];

export function ProgressAndReminderPanel({
  state,
  onAddWeightLog,
  onUpdateTargetWeight,
  onUpdateReminder,
  onTestReminder,
}: ProgressAndReminderPanelProps) {
  const [weightInput, setWeightInput] = useState('');
  const [waistInput, setWaistInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [targetWeightInput, setTargetWeightInput] = useState(
    String(state.weightProfile.targetWeightKg)
  );
  const [notifStatus, setNotifStatus] = useState<string>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const trend = getWeightTrendSummary(
    state.weightLogs,
    state.weightProfile.startWeightKg,
    state.weightProfile.targetWeightKg
  );

  const last7Days = getLast7DaysDates();
  const weeklyWorkoutsTotal = last7Days.reduce(
    (sum, d) => sum + (state.activityHistory[d.date]?.workoutsCount || 0),
    0
  );
  const weeklyExpTotal = last7Days.reduce(
    (sum, d) => sum + (state.activityHistory[d.date]?.expEarned || 0),
    0
  );

  const handleWeightSubmit = (e: FormEvent) => {
    e.preventDefault();
    const w = parseFloat(weightInput);
    if (isNaN(w) || w < 25 || w > 300) return;
    const waist = waistInput ? parseFloat(waistInput) : undefined;
    onAddWeightLog(w, waist, noteInput.trim() || undefined);
    setWeightInput('');
    setWaistInput('');
    setNoteInput('');
  };

  const handleRequestNotification = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        setNotifStatus(perm);
      } catch {
        setNotifStatus('denied');
      }
    }
    onTestReminder();
  };

  const toggleReminderDay = (dayIdx: number) => {
    const exists = state.reminder.days.includes(dayIdx);
    const nextDays = exists
      ? state.reminder.days.filter((d) => d !== dayIdx)
      : [...state.reminder.days, dayIdx];
    onUpdateReminder({ ...state.reminder, days: nextDays });
  };

  // Visual SVG Line Chart math for weight progression
  const chartPoints = trend.sorted;
  const chartWidth = 560;
  const chartHeight = 200;
  const padX = 44;
  const padY = 24;

  const allValues = [
    ...chartPoints.map((p) => p.weightKg),
    state.weightProfile.targetWeightKg,
  ];
  const minVal = Math.min(...allValues) - 1.5;
  const maxVal = Math.max(...allValues) + 1.5;
  const valRange = Math.max(1, maxVal - minVal);

  const mapY = (kg: number) =>
    padY + ((maxVal - kg) / valRange) * (chartHeight - padY * 2);

  const mapX = (index: number, total: number) => {
    if (total <= 1) return chartWidth / 2;
    return padX + (index / (total - 1)) * (chartWidth - padX * 2);
  };

  const targetY = mapY(state.weightProfile.targetWeightKg);
  const linePath = chartPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(i, chartPoints.length)} ${mapY(pt.weightKg)}`)
    .join(' ');

  const maxWeeklyBar = Math.max(
    3,
    ...last7Days.map((d) => state.activityHistory[d.date]?.workoutsCount || 0)
  );

  return (
    <div className="space-y-6">
      {/* Row 1: Weight Tracker Form & Visual Weight Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 souls-panel rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 border-b border-[#3d3326] pb-3 mb-4">
              <Scale className="w-5 h-5 text-[#c99e52]" />
              <div>
                <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
                  Pelacakan Berat Badan
                </h2>
                <p className="text-xs text-[#9a8f7e]">
                  Timbang seminggu 1–3 kali di pagi hari sebelum makan agar datanya akurat.
                </p>
              </div>
            </div>

            <form onSubmit={handleWeightSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs space-y-1">
                  <span className="text-[#9a8f7e] block">Berat Badan (kg) *</span>
                  <input
                    type="number"
                    step="0.1"
                    min="25"
                    max="300"
                    required
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    placeholder="mis. 74.5"
                    className="w-full min-h-[40px] bg-[#090807] border border-[#3d3326] focus:border-[#c99e52] rounded-lg px-3 text-sm text-[#e0d8c8] outline-none"
                  />
                </label>
                <label className="text-xs space-y-1">
                  <span className="text-[#9a8f7e] block">Lingkar Pinggang (cm)</span>
                  <input
                    type="number"
                    step="0.5"
                    min="40"
                    max="200"
                    value={waistInput}
                    onChange={(e) => setWaistInput(e.target.value)}
                    placeholder="Opsional"
                    className="w-full min-h-[40px] bg-[#090807] border border-[#3d3326] focus:border-[#c99e52] rounded-lg px-3 text-sm text-[#e0d8c8] outline-none"
                  />
                </label>
              </div>
              <label className="text-xs space-y-1 block">
                <span className="text-[#9a8f7e] block">Catatan Kondisi / Energi</span>
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="mis. Badan terasa lebih ringan setelah 3x latihan"
                  className="w-full min-h-[40px] bg-[#090807] border border-[#3d3326] focus:border-[#c99e52] rounded-lg px-3 text-sm text-[#e0d8c8] outline-none"
                />
              </label>
              <button
                type="submit"
                className="w-full min-h-[42px] rounded-lg bg-[#c99e52] hover:brightness-110 text-[#090807] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Simpan Catatan Berat Badan
              </button>
            </form>
          </div>

          <div className="pt-3 border-t border-[#3d3326] flex items-center justify-between gap-2 text-xs">
            <span className="text-[#9a8f7e]">Target Berat Ideal (kg):</span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                value={targetWeightInput}
                onChange={(e) => setTargetWeightInput(e.target.value)}
                aria-label="Target berat badan dalam kg"
                className="w-20 min-h-[34px] bg-[#090807] border border-[#3d3326] rounded px-2 text-center font-mono text-[#c99e52]"
              />
              <button
                type="button"
                onClick={() => {
                  const val = parseFloat(targetWeightInput);
                  if (!isNaN(val) && val >= 30 && val <= 250) onUpdateTargetWeight(val);
                }}
                className="min-h-[34px] px-3 rounded bg-[#1d1814] border border-[#c99e52]/50 text-[#c99e52] font-semibold cursor-pointer"
              >
                Set
              </button>
            </div>
          </div>
        </div>

        {/* Visual SVG Weight Progression Chart */}
        <div className="lg:col-span-7 souls-panel-gold rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3d3326] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-emerald-400" />
                <div>
                  <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
                    Grafik Perkembangan Berat Badan
                  </h2>
                  <p className="text-xs text-[#9a8f7e]">
                    Pantau tren penurunan bertahap tanpa stres fluktuasi harian.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 font-mono text-xs tabular-nums">
                <span className="text-[#e0d8c8]">
                  Saat ini: <strong className="text-[#c99e52]">{trend.latest} kg</strong>
                </span>
                <span
                  className={
                    trend.totalChange <= 0 ? 'text-emerald-400' : 'text-[#e26d28]'
                  }
                >
                  Perubahan: {trend.totalChange > 0 ? `+${trend.totalChange}` : trend.totalChange} kg
                </span>
              </div>
            </div>

            {chartPoints.length === 0 ? (
              <div className="h-52 rounded-xl bg-[#090807] border border-dashed border-[#3d3326] flex flex-col items-center justify-center text-center p-4">
                <Scale className="w-8 h-8 text-[#9a8f7e] mb-2" />
                <p className="text-sm font-semibold text-[#e0d8c8]">
                  Belum Ada Data Berat Badan Tercatat
                </p>
                <p className="text-xs text-[#9a8f7e] max-w-sm mt-1">
                  Masukkan berat badan pertamamu di formulir samping untuk mulai melihat grafik visual mingguanmu!
                </p>
              </div>
            ) : (
              <div className="bg-[#090807] border border-[#3d3326] rounded-xl p-3">
                <svg
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="w-full h-48 overflow-visible"
                  role="img"
                  aria-label="Grafik tren berat badan"
                >
                  {/* Target Reference Dashed Line */}
                  <line
                    x1={padX}
                    y1={targetY}
                    x2={chartWidth - padX}
                    y2={targetY}
                    stroke="#2d6a4f"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  <text
                    x={chartWidth - padX}
                    y={targetY - 6}
                    fill="#34d399"
                    fontSize="10"
                    textAnchor="end"
                  >
                    Target {state.weightProfile.targetWeightKg} kg
                  </text>

                  {/* Trend Line */}
                  {chartPoints.length > 1 && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#c99e52"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Data Points */}
                  {chartPoints.map((pt, i) => {
                    const cx = mapX(i, chartPoints.length);
                    const cy = mapY(pt.weightKg);
                    return (
                      <g key={pt.id}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r="5.5"
                          fill="#e26d28"
                          stroke="#090807"
                          strokeWidth="2"
                        />
                        <text
                          x={cx}
                          y={cy - 10}
                          fill="#e0d8c8"
                          fontSize="11"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          {pt.weightKg}
                        </text>
                        <text
                          x={cx}
                          y={chartHeight - 4}
                          fill="#9a8f7e"
                          fontSize="10"
                          textAnchor="middle"
                        >
                          {pt.date.slice(5)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>

          {chartPoints.length > 0 && (
            <div className="mt-3 max-h-28 overflow-y-auto space-y-1 text-xs">
              {[...chartPoints].reverse().map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between bg-[#090807] border border-[#3d3326]/70 rounded px-3 py-1.5 font-mono"
                >
                  <span className="text-[#9a8f7e]">{entry.date}</span>
                  <span className="text-[#e0d8c8] font-bold">
                    {entry.weightKg} kg {entry.waistCm ? `· Pinggang ${entry.waistCm} cm` : ''}
                  </span>
                  <span className="text-[#c99e52] truncate max-w-[160px] font-sans">
                    {entry.note || '-'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Weekly Progress Visual Bar Chart + Workout Reminder Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Visual Consistency Chart */}
        <div className="lg:col-span-7 souls-panel rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3d3326] pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#e26d28]" />
              <div>
                <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
                  Progres Mingguan Visual (7 Hari Terakhir)
                </h2>
                <p className="text-xs text-[#9a8f7e]">
                  Total minggu ini: <strong className="text-[#e0d8c8]">{weeklyWorkoutsTotal} latihan</strong> ·{' '}
                  <strong className="text-[#c99e52]">{weeklyExpTotal} EXP</strong> diraih.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 bg-[#090807] border border-[#3d3326] rounded-xl p-4">
            {last7Days.map((day) => {
              const rec = state.activityHistory[day.date];
              const count = rec?.workoutsCount || 0;
              const isToday = day.date === getTodayIsoDate();
              const barPct = count === 0 ? 8 : Math.min(100, Math.round((count / maxWeeklyBar) * 100));

              return (
                <div key={day.date} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-[11px] font-mono text-[#c99e52] tabular-nums">
                    {count > 0 ? `${count}x` : '0'}
                  </span>
                  <div className="w-full max-w-[36px] flex-1 flex items-end justify-center">
                    <div
                      className={`w-full rounded-t-md transition-all duration-300 ${
                        count > 0
                          ? 'bg-gradient-to-t from-[#2d6a4f] to-[#e26d28]'
                          : 'bg-[#1d1814]'
                      }`}
                      style={{ height: `${barPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      isToday ? 'text-[#fbbf24] font-bold' : 'text-[#9a8f7e]'
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workout Reminder & Notification Scheduler */}
        <div className="lg:col-span-5 souls-panel rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#3d3326] pb-3">
              <div className="flex items-center gap-2">
                {state.reminder.enabled ? (
                  <BellRing className="w-5 h-5 text-[#e26d28]" />
                ) : (
                  <Bell className="w-5 h-5 text-[#9a8f7e]" />
                )}
                <div>
                  <h2 className="font-[var(--font-display)] text-base font-bold text-[#e0d8c8]">
                    Pengingat Workout Terjadwal
                  </h2>
                  <p className="text-xs text-[#9a8f7e]">
                    Notifikasi otomatis pada jam latihan pilihanmu.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={state.reminder.enabled}
                onClick={() =>
                  onUpdateReminder({
                    ...state.reminder,
                    enabled: !state.reminder.enabled,
                  })
                }
                className={`min-h-[34px] px-3 rounded-lg text-xs font-bold cursor-pointer border ${
                  state.reminder.enabled
                    ? 'bg-[#2d6a4f] border-emerald-400/50 text-white'
                    : 'bg-[#090807] border-[#3d3326] text-[#9a8f7e]'
                }`}
              >
                {state.reminder.enabled ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#9a8f7e] block">Jam Pengingat</span>
                <input
                  type="time"
                  value={state.reminder.time}
                  onChange={(e) =>
                    onUpdateReminder({ ...state.reminder, time: e.target.value })
                  }
                  className="w-full min-h-[40px] bg-[#090807] border border-[#3d3326] rounded-lg px-3 text-sm font-mono text-[#e0d8c8]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#9a8f7e] block">Pesan Pengingat</span>
                <input
                  type="text"
                  value={state.reminder.label}
                  onChange={(e) =>
                    onUpdateReminder({ ...state.reminder, label: e.target.value })
                  }
                  className="w-full min-h-[40px] bg-[#090807] border border-[#3d3326] rounded-lg px-3 text-xs text-[#e0d8c8]"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-[#9a8f7e] block">Hari Latihan</span>
              <div className="grid grid-cols-7 gap-1.5">
                {DAY_LABELS.map((d) => {
                  const active = state.reminder.days.includes(d.idx);
                  return (
                    <button
                      key={d.idx}
                      type="button"
                      onClick={() => toggleReminderDay(d.idx)}
                      className={`min-h-[36px] rounded-lg text-xs font-semibold border cursor-pointer ${
                        active
                          ? 'bg-[#c99e52]/20 border-[#c99e52] text-[#fbbf24]'
                          : 'bg-[#090807] border-[#3d3326] text-[#9a8f7e]'
                      }`}
                    >
                      {d.short}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#3d3326] space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#9a8f7e]">
              <span>Izin Notifikasi Browser:</span>
              <span className="font-mono text-[#c99e52] flex items-center gap-1">
                {notifStatus === 'granted' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                {notifStatus === 'granted'
                  ? 'Diizinkan'
                  : notifStatus === 'denied'
                  ? 'Diblokir (Banner In-App Aktif)'
                  : 'Belum Diminta'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleRequestNotification}
              className="w-full min-h-[40px] rounded-lg bg-[#e26d28]/20 hover:bg-[#e26d28]/35 border border-[#e26d28] text-[#e26d28] text-xs font-bold cursor-pointer"
            >
              Aktifkan Izin & Tes Notifikasi Sekarang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
