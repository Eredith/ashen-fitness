import { Award, Flame, Heart, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import { ACHIEVEMENT_CATALOG, ITEM_CATALOG } from '../data/gameData';
import { AttributeKey, EquipSlot, GameState } from '../types/rpg';
import {
  DerivedPlayerStats,
  expRequiredForLevel,
  getBonfireSoulCost,
  getCharacterPhysiqueStage,
} from '../utils/rpgEngine';
import { CharacterPaperdoll } from './CharacterPaperdoll';
import { LevelEmblem } from './LevelEmblem';
import { ActiveTab } from './Sidebar';

interface CharacterOverviewProps {
  state: GameState;
  stats: DerivedPlayerStats;
  onSpendStatPoint: (attr: AttributeKey) => void;
  onBonfireLevelUp: (attr: AttributeKey) => void;
  onUnequipSlot: (slot: EquipSlot) => void;
  onNavigate: (tab: ActiveTab) => void;
}

const ATTR_META: Record<
  AttributeKey,
  { name: string; effect: string; accent: string }
> = {
  VIG: { name: 'Vigor (VIG)', effect: '+10 Max HP per poin', accent: 'text-red-400' },
  STR: { name: 'Strength (STR)', effect: '+2 Attack fisik per poin', accent: 'text-[#c99e52]' },
  DEX: { name: 'Dexterity (DEX)', effect: '+1 Attack & +1% Critical', accent: 'text-[#e26d28]' },
  END: { name: 'Endurance (END)', effect: '+5 Stamina & +1 Defense', accent: 'text-emerald-400' },
  WIL: { name: 'Willpower (WIL)', effect: '+4% Souls & +3% EXP', accent: 'text-sky-400' },
};

const SLOT_LABELS: { slot: EquipSlot; label: string; emptyText: string }[] = [
  { slot: 'weapon', label: 'Weapon', emptyText: 'Tangan Kosong (Bare Fists)' },
  { slot: 'armor', label: 'Armor', emptyText: 'Tanpa Baju (Naked)' },
  { slot: 'helm', label: 'Helm', emptyText: 'Tanpa Helm' },
  { slot: 'shield', label: 'Shield', emptyText: 'Tanpa Perisai' },
  { slot: 'charm', label: 'Charm', emptyText: 'Belum Ada Charm' },
  { slot: 'rune', label: 'Rune', emptyText: 'Belum Ada Rune' },
];

export function CharacterOverview({
  state,
  stats,
  onSpendStatPoint,
  onBonfireLevelUp,
  onUnequipSlot,
  onNavigate,
}: CharacterOverviewProps) {
  const expNeeded = expRequiredForLevel(state.level);
  const expRemaining = Math.max(0, expNeeded - state.exp);
  const expPct = Math.min(100, Math.round((state.exp / expNeeded) * 100));
  const soulCost = getBonfireSoulCost(state.level);
  const physique = getCharacterPhysiqueStage(state);
  const physiquePct = physique.nextScoreTarget
    ? Math.min(100, Math.round((physique.score / physique.nextScoreTarget) * 100))
    : 100;

  const equippedCount = Object.values(state.equipped).filter(Boolean).length;
  const recentBadges = ACHIEVEMENT_CATALOG.filter((a) =>
    state.unlockedAchievements.includes(a.id)
  );

  return (
    <div className="space-y-6">
      {/* Main Split: Character Paperdoll + Attributes & EXP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Human Character Paperdoll + Physique Evolution */}
        <div className="lg:col-span-5 souls-panel-gold rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 border-b border-[#3d3326] pb-3 mb-4">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#c99e52]">Wujud Karakter Saat Ini</p>
                <div className="flex items-center gap-3 flex-wrap mt-1">
                  <h1 className="font-[var(--font-display)] text-xl sm:text-2xl font-bold text-[#e0d8c8] leading-tight">
                    {state.charName}
                  </h1>
                  <LevelEmblem
                    level={state.level}
                    isEmbered={stats.isEmbered}
                    showRankHint
                  />
                </div>
              </div>
              <span className="text-xs font-mono text-[#9a8f7e] tabular-nums shrink-0">
                {equippedCount}/6 Slot Terpasang
              </span>
            </div>

            <div className="relative mx-auto w-full max-w-[290px] aspect-[4/5] rounded-xl bg-gradient-to-b from-[#181410] via-[#0e0c0a] to-[#090807] border border-[#3d3326] flex items-center justify-center overflow-hidden">
              <CharacterPaperdoll
                equipped={state.equipped}
                isEmbered={stats.isEmbered}
                level={state.level}
                physiqueStage={physique.stage}
                className="w-full h-full p-2"
              />
              <div className="absolute bottom-2.5 inset-x-3 text-center bg-[#090807]/85 border border-[#3d3326] rounded-lg px-2.5 py-1.5 text-xs font-[var(--font-lore)] italic text-[#e0d8c8]">
                {equippedCount === 0
                  ? `${physique.name} — selesaikan latihan dada & perut untuk evolusi fisik.`
                  : `Elemen Aktif: ${stats.primaryElement.toUpperCase()} · ${stats.statusProcs.length} Efek Status`}
              </div>
            </div>

            {/* Physical Evolution Tracker */}
            <div className="mt-3 bg-[#090807] border border-[#3d3326] rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-semibold text-[#c99e52]">
                  Evolusi Fisik: {physique.name}
                </span>
                <span className="font-mono text-[11px] text-[#9a8f7e] tabular-nums shrink-0">
                  {physique.nextScoreTarget
                    ? `${physique.score}/${physique.nextScoreTarget} Poin`
                    : 'Tahap Puncak'}
                </span>
              </div>
              <div className="souls-bar-track h-2 rounded-full">
                <div
                  className="h-full bg-gradient-to-r from-[#2d6a4f] via-[#c99e52] to-[#e26d28] transition-all duration-300"
                  style={{ width: `${physiquePct}%` }}
                />
              </div>
              <p className="text-[11px] text-[#9a8f7e]">{physique.subtitle}</p>
            </div>
          </div>

          {/* Derived Combat Stats Strip */}
          <div className="grid grid-cols-4 gap-2 mt-4 text-center font-mono tabular-nums">
            <div className="bg-[#090807] border border-[#3d3326] rounded-lg p-2.5">
              <div className="text-[10px] text-[#9a8f7e] flex items-center justify-center gap-1">
                <Heart className="w-3 h-3 text-red-400" /> HP
              </div>
              <div className="text-sm font-bold text-red-300 mt-0.5">{stats.maxHp}</div>
            </div>
            <div className="bg-[#090807] border border-[#3d3326] rounded-lg p-2.5">
              <div className="text-[10px] text-[#9a8f7e] flex items-center justify-center gap-1">
                <Swords className="w-3 h-3 text-[#c99e52]" /> ATK
              </div>
              <div className="text-sm font-bold text-[#c99e52] mt-0.5">{stats.totalAtk}</div>
            </div>
            <div className="bg-[#090807] border border-[#3d3326] rounded-lg p-2.5">
              <div className="text-[10px] text-[#9a8f7e] flex items-center justify-center gap-1">
                <Shield className="w-3 h-3 text-emerald-400" /> DEF
              </div>
              <div className="text-sm font-bold text-emerald-300 mt-0.5">{stats.totalDef}</div>
            </div>
            <div className="bg-[#090807] border border-[#3d3326] rounded-lg p-2.5">
              <div className="text-[10px] text-[#9a8f7e] flex items-center justify-center gap-1">
                <Zap className="w-3 h-3 text-[#e26d28]" /> CRIT
              </div>
              <div className="text-sm font-bold text-[#e26d28] mt-0.5">{stats.critChance}%</div>
            </div>
          </div>
        </div>

        {/* Right: EXP Progress + 5 Base Stats + 6 Item Slots */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* EXP & Level Progression Card */}
          <div className="souls-panel rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <p className="text-xs text-[#c99e52] font-medium">Progres Level Karakter</p>
                <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
                  Level {state.level} → Level {state.level + 1}
                </h2>
              </div>
              <div className="text-right font-mono tabular-nums">
                <span className="text-sm font-bold text-[#c99e52]">
                  {state.exp} / {expNeeded} EXP
                </span>
                <p className="text-xs text-[#9a8f7e]">Butuh {expRemaining} EXP lagi</p>
              </div>
            </div>

            <div className="souls-bar-track h-4 rounded-md">
              <div
                className="h-full bg-gradient-to-r from-[#9a7432] via-[#c99e52] to-[#fbbf24] transition-all duration-500"
                style={{ width: `${expPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-[#3d3326]/70">
              <div className="text-xs text-[#9a8f7e]">
                Latihan selesai: <strong className="text-[#e0d8c8]">{state.totalWorkoutsDone}x</strong> ·
                Defisit streak: <strong className="text-[#e26d28]">{state.deficitStreakDays} hari</strong> ·
                Badge: <strong className="text-[#c99e52]">{recentBadges.length}/{ACHIEVEMENT_CATALOG.length}</strong>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('workout')}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[#e26d28]/20 hover:bg-[#e26d28]/35 border border-[#e26d28] text-[#e26d28] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Mulai Workout (+EXP)
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('battle')}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[#8c241b]/40 hover:bg-[#8c241b]/65 border border-[#c99e52]/60 text-[#e0d8c8] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Masuk Battle Arena
                </button>
              </div>
            </div>
          </div>

          {/* 5 Base Attributes (Starts All 5) */}
          <div className="souls-panel rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3d3326] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#e26d28]" />
                <div>
                  <h2 className="font-[var(--font-display)] text-base font-bold text-[#e0d8c8]">
                    Statistik Dasar Pejuang (Awal Rata 5)
                  </h2>
                  <p className="text-xs text-[#9a8f7e]">
                    {state.unspentStatPoints > 0
                      ? `Kamu punya ${state.unspentStatPoints} Poin Stat Gratis dari Level Up!`
                      : `Gunakan Souls (${soulCost} Souls) atau naik level dari workout untuk upgrade stat.`}
                  </p>
                </div>
              </div>
              {state.unspentStatPoints > 0 && (
                <span className="font-mono text-xs font-bold text-[#fbbf24] bg-[#c99e52]/15 border border-[#c99e52]/50 px-2.5 py-1 rounded-md">
                  +{state.unspentStatPoints} Poin Gratis
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(Object.keys(ATTR_META) as AttributeKey[]).map((key) => {
                const meta = ATTR_META[key];
                const val = state.attributes[key];
                const canUsePoint = state.unspentStatPoints > 0;
                const canUseSouls = state.souls >= soulCost;

                return (
                  <div
                    key={key}
                    className="p-3 rounded-lg bg-[#090807]/90 border border-[#3d3326] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className={`text-xs font-bold ${meta.accent}`}>{meta.name}</div>
                      <div className="text-[11px] text-[#9a8f7e] truncate">{meta.effect}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        data-testid={`attr-val-${key}`}
                        className="font-mono text-base font-bold text-[#e0d8c8] tabular-nums w-7 text-center"
                      >
                        {val}
                      </span>
                      {canUsePoint ? (
                        <button
                          type="button"
                          onClick={() => onSpendStatPoint(key)}
                          aria-label={`Tambah poin gratis ke ${meta.name}`}
                          className="min-h-[36px] px-2.5 rounded bg-[#c99e52]/25 hover:bg-[#c99e52]/40 border border-[#c99e52] text-[#fbbf24] font-mono text-xs font-bold transition-colors cursor-pointer"
                        >
                          +1 Gratis
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onBonfireLevelUp(key)}
                          disabled={!canUseSouls}
                          aria-label={`Naikkan ${meta.name} dengan ${soulCost} Souls`}
                          className={`min-h-[36px] px-2.5 rounded font-mono text-xs font-bold border transition-colors ${
                            canUseSouls
                              ? 'bg-[#1d1814] hover:bg-[#c99e52]/20 border-[#c99e52]/60 text-[#c99e52] cursor-pointer'
                              : 'bg-[#110f0d] border-[#3d3326] text-[#9a8f7e]/50 cursor-not-allowed'
                          }`}
                        >
                          +1 ({soulCost})
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6 Quick Equipment Slots */}
          <div className="souls-panel rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-[var(--font-display)] text-base font-bold text-[#c99e52]">
                Slot Perlengkapan Karakter
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('armory')}
                className="text-xs font-semibold text-[#c99e52] hover:underline cursor-pointer"
              >
                Kelola Item & Progresi →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {SLOT_LABELS.map(({ slot, label, emptyText }) => {
                const itemId = state.equipped[slot];
                const item = itemId ? ITEM_CATALOG.find((i) => i.id === itemId) : null;
                return (
                  <div
                    key={slot}
                    className={`p-3 rounded-lg border flex items-center justify-between gap-2 ${
                      item
                        ? 'bg-[#14110f] border-[#c99e52]/60'
                        : 'bg-[#090807]/70 border-dashed border-[#3d3326]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#9a8f7e]">
                        {label}
                      </div>
                      <div
                        className={`text-xs font-semibold truncate mt-0.5 ${
                          item ? 'text-[#e0d8c8]' : 'text-[#9a8f7e]/70 italic'
                        }`}
                      >
                        {item ? item.name : emptyText}
                      </div>
                    </div>
                    {item ? (
                      <button
                        type="button"
                        onClick={() => onUnequipSlot(slot)}
                        className="text-[11px] font-medium text-red-300 hover:text-red-200 px-2 py-1 rounded bg-[#1d1814] border border-[#3d3326] shrink-0 cursor-pointer"
                      >
                        Lepas
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigate('armory')}
                        className="text-[11px] font-medium text-[#c99e52] hover:underline shrink-0 cursor-pointer"
                      >
                        Pilih
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Achievement & Exclusive Badge Preview Strip */}
      <div className="souls-panel rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-[#1d1814] border border-[#c99e52]/50 flex items-center justify-center text-[#c99e52] shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#e0d8c8]">
              Badge Eksklusif Terbuka ({recentBadges.length}/{ACHIEVEMENT_CATALOG.length})
            </h3>
            <p className="text-xs text-[#9a8f7e]">
              {recentBadges.length === 0
                ? 'Selesaikan tantangan fisik harian atau defisit kalori untuk meraih badge pertamamu.'
                : recentBadges.map((b) => b.badgeName).join(' · ')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('armory')}
          className="min-h-[40px] px-4 py-2 rounded-lg bg-[#1d1814] hover:bg-[#3d3326]/50 border border-[#c99e52]/40 text-[#c99e52] text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Lihat Semua Achievement</span>
        </button>
      </div>
    </div>
  );
}
