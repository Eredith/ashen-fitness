import { FormEvent, useState } from 'react';
import { Bell, Flame, Music, RotateCcw, Save, Sliders, User, Volume2, VolumeX } from 'lucide-react';
import { GameState } from '../types/rpg';
import { ActiveTab } from './Sidebar';

interface SettingsPanelProps {
  state: GameState;
  audioEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  bonfireEnabled: boolean;
  bonfireVolume: number;
  onToggleAudio: () => void;
  onToggleMusic: () => void;
  onChangeMusicVolume: (vol: number) => void;
  onToggleBonfire: () => void;
  onChangeBonfireVolume: (vol: number) => void;
  onSaveSettings: (params: {
    charName: string;
    tdee: number;
    calorieTarget: number;
    targetWeightKg: number;
  }) => void;
  onOpenResetModal: () => void;
  onGoToReminder: (tab: ActiveTab) => void;
}

export function SettingsPanel({
  state,
  audioEnabled,
  musicEnabled,
  musicVolume,
  bonfireEnabled,
  bonfireVolume,
  onToggleAudio,
  onToggleMusic,
  onChangeMusicVolume,
  onToggleBonfire,
  onChangeBonfireVolume,
  onSaveSettings,
  onOpenResetModal,
  onGoToReminder,
}: SettingsPanelProps) {
  const [charName, setCharName] = useState(state.charName);
  const [tdee, setTdee] = useState(String(state.calories.tdee));
  const [calorieTarget, setCalorieTarget] = useState(String(state.calories.target));
  const [targetWeightKg, setTargetWeightKg] = useState(
    String(state.weightProfile.targetWeightKg)
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      charName: charName.trim() || 'Ashen One',
      tdee: parseInt(tdee, 10) || 2200,
      calorieTarget: parseInt(calorieTarget, 10) || 1750,
      targetWeightKg: parseFloat(targetWeightKg) || 68,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <p className="text-xs text-[#c99e52] font-medium">Konfigurasi & Preferensi</p>
        <h1 className="font-[var(--font-display)] text-xl sm:text-2xl font-bold text-[#e0d8c8]">
          Pengaturan Karakter & Aplikasi
        </h1>
        <p className="text-xs sm:text-sm text-[#9a8f7e] mt-1">
          Semua pengaturan profil pejuang, target kalori, suara game, dan reset progres disatukan di sini agar dashboard tetap bersih.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form: Profile, Calorie Target & Target Weight */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 souls-panel-gold rounded-xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center gap-2 border-b border-[#3d3326] pb-3">
            <User className="w-5 h-5 text-[#c99e52]" />
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#e0d8c8]">
              Identitas Pejuang & Target Harian
            </h2>
          </div>

          <div className="space-y-4 text-xs">
            <label className="block space-y-1.5">
              <span className="text-[#9a8f7e] font-semibold block">Nama Karakter</span>
              <input
                type="text"
                required
                maxLength={24}
                value={charName}
                onChange={(e) => setCharName(e.target.value)}
                className="w-full min-h-[42px] bg-[#090807] border border-[#3d3326] focus:border-[#c99e52] rounded-lg px-3.5 text-sm text-[#e0d8c8] outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block space-y-1.5">
                <span className="text-[#9a8f7e] font-semibold block">TDEE Harian (kkal)</span>
                <input
                  type="number"
                  required
                  min={1200}
                  max={6000}
                  value={tdee}
                  onChange={(e) => setTdee(e.target.value)}
                  className="w-full min-h-[42px] bg-[#090807] border border-[#3d3326] focus:border-[#c99e52] rounded-lg px-3 text-sm font-mono text-[#e0d8c8] outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[#9a8f7e] font-semibold block">Target Defisit (kkal)</span>
                <input
                  type="number"
                  required
                  min={1000}
                  max={5000}
                  value={calorieTarget}
                  onChange={(e) => setCalorieTarget(e.target.value)}
                  className="w-full min-h-[42px] bg-[#090807] border border-[#3d3326] focus:border-[#c99e52] rounded-lg px-3 text-sm font-mono text-[#e0d8c8] outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[#9a8f7e] font-semibold block">Target Berat (kg)</span>
                <input
                  type="number"
                  step="0.5"
                  required
                  min={30}
                  max={250}
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(e.target.value)}
                  className="w-full min-h-[42px] bg-[#090807] border border-[#3d3326] focus:border-[#c99e52] rounded-lg px-3 text-sm font-mono text-[#e0d8c8] outline-none"
                />
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[42px] px-5 py-2 rounded-lg bg-[#c99e52] hover:brightness-110 text-[#090807] text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Pengaturan</span>
          </button>
        </form>

        {/* Audio, Reminder Link & Reset */}
        <div className="lg:col-span-5 space-y-5">
          {/* Audio & Notification Settings */}
          <div className="souls-panel rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#3d3326] pb-3">
              <Sliders className="w-5 h-5 text-[#e26d28]" />
              <h2 className="font-[var(--font-display)] text-base font-bold text-[#e0d8c8]">
                Audio & Pengingat
              </h2>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#090807] border border-[#3d3326]">
              <div>
                <div className="text-xs font-bold text-[#e0d8c8]">Efek Suara UI & Battle (SFX)</div>
                <div className="text-[11px] text-[#9a8f7e]">
                  Klik menu, equip armor, elemen serangan, dan fanfare level up.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={audioEnabled}
                onClick={onToggleAudio}
                className={`min-h-[38px] px-3.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  audioEnabled
                    ? 'bg-[#2d6a4f] border-emerald-400/50 text-white'
                    : 'bg-[#14110f] border-[#3d3326] text-[#9a8f7e]'
                }`}
              >
                {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span>{audioEnabled ? 'Aktif' : 'Mati'}</span>
              </button>
            </div>

            <div className="p-3 rounded-lg bg-[#090807] border border-[#3d3326] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[#e0d8c8]">Musik Latar Dark Fantasy</div>
                  <div className="text-[11px] text-[#9a8f7e]">
                    Tema Shrine (melancholic harp & choir) otomatis berubah ke Boss Theme saat masuk Arena.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={musicEnabled}
                  onClick={onToggleMusic}
                  className={`min-h-[38px] px-3.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    musicEnabled
                      ? 'bg-[#2d6a4f] border-emerald-400/50 text-white'
                      : 'bg-[#14110f] border-[#3d3326] text-[#9a8f7e]'
                  }`}
                >
                  <Music className="w-4 h-4" />
                  <span>{musicEnabled ? 'Aktif' : 'Mati'}</span>
                </button>
              </div>
              <label className="flex items-center gap-3 text-[11px] text-[#9a8f7e]">
                <span className="shrink-0 font-semibold">Volume Musik</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(musicVolume * 100)}
                  onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                  disabled={!musicEnabled}
                  className="flex-1 accent-[#c99e52] cursor-pointer"
                />
                <span className="font-mono tabular-nums text-[#c99e52] w-9 text-right">
                  {Math.round(musicVolume * 100)}%
                </span>
              </label>
            </div>

            <div className="p-3 rounded-lg bg-[#090807] border border-[#3d3326] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[#e0d8c8]">Suara Api Bonfire (Dark Souls)</div>
                  <div className="text-[11px] text-[#9a8f7e]">
                    Deru api unggun & gemeretak bara kayu bakar menyala sepanjang sesi.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={bonfireEnabled}
                  onClick={onToggleBonfire}
                  className={`min-h-[38px] px-3.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    bonfireEnabled
                      ? 'bg-[#e26d28]/25 border-[#e26d28] text-[#fbbf24]'
                      : 'bg-[#14110f] border-[#3d3326] text-[#9a8f7e]'
                  }`}
                >
                  <Flame className="w-4 h-4" />
                  <span>{bonfireEnabled ? 'Menyala' : 'Padam'}</span>
                </button>
              </div>
              <label className="flex items-center gap-3 text-[11px] text-[#9a8f7e]">
                <span className="shrink-0 font-semibold">Volume Api</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(bonfireVolume * 100)}
                  onChange={(e) => onChangeBonfireVolume(Number(e.target.value) / 100)}
                  disabled={!bonfireEnabled}
                  className="flex-1 accent-[#e26d28] cursor-pointer"
                />
                <span className="font-mono tabular-nums text-[#e26d28] w-9 text-right">
                  {Math.round(bonfireVolume * 100)}%
                </span>
              </label>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#090807] border border-[#3d3326]">
              <div>
                <div className="text-xs font-bold text-[#e0d8c8]">Jadwal Notifikasi Workout</div>
                <div className="text-[11px] text-[#9a8f7e]">
                  {state.reminder.enabled
                    ? `Aktif pukul ${state.reminder.time}`
                    : 'Saat ini nonaktif'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onGoToReminder('progress')}
                className="min-h-[38px] px-3 rounded-lg bg-[#1d1814] hover:bg-[#3d3326]/50 border border-[#c99e52]/50 text-[#c99e52] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Atur Jadwal</span>
              </button>
            </div>
          </div>

          {/* New Game / Reset to Lv. 1 */}
          <div className="souls-panel rounded-xl p-5 space-y-3 border-[#8c241b]/60">
            <h2 className="font-[var(--font-display)] text-base font-bold text-red-300">
              Mulai Ulang (New Game)
            </h2>
            <p className="text-xs text-[#9a8f7e] leading-relaxed">
              Mengembalikan karakter ke <strong>Human Lv. 1 (Tanpa Baju)</strong> dengan semua stats <strong>5 / 5 / 5 / 5 / 5</strong>, EXP 0, dan mengosongkan tas item.
            </p>
            <button
              type="button"
              onClick={onOpenResetModal}
              className="w-full min-h-[40px] px-4 rounded-lg bg-[#8c241b]/40 hover:bg-[#8c241b]/70 border border-[#8c241b] text-red-200 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Karakter ke Level 1</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
