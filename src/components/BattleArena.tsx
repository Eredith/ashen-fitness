import { useState } from 'react';
import {
  Flame,
  FlaskConical,
  Gift,
  Shield,
  Skull,
  Snowflake,
  Sparkles,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import { BOSS_CATALOG, POTION_RECIPES, WEEKLY_RAID_BOSSES } from '../data/gameData';
import {
  BattleBuffId,
  BattleState,
  BossDef,
  ElementType,
  GameState,
  StatusEffectType,
} from '../types/rpg';
import {
  BattleActionType,
  createShadowRivalBoss,
  DerivedPlayerStats,
  getCharacterPhysiqueStage,
  getTodayIsoDate,
} from '../utils/rpgEngine';
import { CharacterPaperdoll } from './CharacterPaperdoll';

interface BattleArenaProps {
  state: GameState;
  stats: DerivedPlayerStats;
  battle: BattleState;
  onSelectBoss: (bossId: string) => void;
  onStartShadowDuel: () => void;
  onAction: (action: BattleActionType) => void;
  onRestartBattle: () => void;
  onActivateBuff: (buffId: BattleBuffId) => void;
  onStrikeWeeklyRaid: () => void;
  onClaimWeeklyRaid: () => void;
}

const ELEMENT_COLOR: Record<ElementType, string> = {
  physical: 'text-[#e0d8c8]',
  fire: 'text-[#e26d28]',
  frost: 'text-sky-400',
  poison: 'text-emerald-400',
  lightning: 'text-amber-300',
  shadow: 'text-purple-400',
};

const STATUS_BADGE: Record<StatusEffectType, { label: string; color: string }> = {
  poison: { label: 'POISON', color: 'bg-emerald-950/90 text-emerald-300 border-emerald-500/60' },
  burn: { label: 'BURN', color: 'bg-orange-950/90 text-orange-300 border-orange-500/60' },
  frost: { label: 'FROST (-ATK)', color: 'bg-sky-950/90 text-sky-300 border-sky-500/60' },
  bleed: { label: 'BLEED', color: 'bg-red-950/90 text-red-300 border-red-500/60' },
  lifesteal: { label: 'LIFESTEAL', color: 'bg-rose-950/90 text-rose-300 border-rose-500/60' },
};

function BossArtwork({ artType, hit }: { artType: BossDef['artType']; hit: boolean }) {
  const shakeClass = hit ? 'boss-hit-shake' : '';
  if (artType === 'iudex') {
    return (
      <svg viewBox="0 0 200 200" className={`w-36 h-36 sm:w-44 sm:h-44 ${shakeClass}`}>
        <path d="M 48 160 L 66 84 L 134 84 L 152 160 Z" fill="#27272a" stroke="#c99e52" strokeWidth="2.2" />
        <path d="M 82 84 L 86 44 L 100 34 L 114 44 L 118 84 Z" fill="#18181b" stroke="#c99e52" strokeWidth="2.2" />
        <line x1="90" y1="62" x2="110" y2="62" stroke="#e26d28" strokeWidth="3.5" />
        <line x1="146" y1="170" x2="164" y2="28" stroke="#78350f" strokeWidth="4.5" />
        <path d="M 164 30 L 188 48 L 160 76 Z" fill="#52525b" stroke="#c99e52" strokeWidth="1.8" />
      </svg>
    );
  }
  if (artType === 'vordt') {
    return (
      <svg viewBox="0 0 200 200" className={`w-36 h-36 sm:w-44 sm:h-44 ${shakeClass}`}>
        <path d="M 34 150 Q 48 80 100 84 Q 152 80 166 150 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.2" />
        <path d="M 74 86 L 64 46 L 86 64 L 100 42 L 114 64 L 136 46 L 126 86 Z" fill="#0f172a" stroke="#c99e52" strokeWidth="2" />
        <line x1="84" y1="72" x2="116" y2="72" stroke="#38bdf8" strokeWidth="3.5" />
        <line x1="145" y1="168" x2="168" y2="34" stroke="#475569" strokeWidth="5" />
        <polygon points="150,24 188,34 180,64 144,54" fill="#334155" stroke="#38bdf8" strokeWidth="2" />
      </svg>
    );
  }
  if (artType === 'watchers') {
    return (
      <svg viewBox="0 0 200 200" className={`w-36 h-36 sm:w-44 sm:h-44 ${shakeClass}`}>
        <path d="M 48 160 L 68 86 L 132 86 L 152 160 Z" fill="#18181b" stroke="#34d399" strokeWidth="2" />
        <polygon points="100,24 74,86 126,86" fill="#090807" stroke="#c99e52" strokeWidth="2" />
        <line x1="88" y1="74" x2="112" y2="74" stroke="#34d399" strokeWidth="3" />
        <line x1="42" y1="160" x2="158" y2="46" stroke="#34d399" strokeWidth="3.8" />
      </svg>
    );
  }
  if (artType === 'pontiff') {
    return (
      <svg viewBox="0 0 200 200" className={`w-36 h-36 sm:w-44 sm:h-44 ${shakeClass}`}>
        <circle cx="100" cy="70" r="42" fill="none" stroke="#c99e52" strokeWidth="1.8" strokeDasharray="5 4" />
        <path d="M 52 162 L 70 84 L 130 84 L 148 162 Z" fill="#1e1b4b" stroke="#c99e52" strokeWidth="2" />
        <path d="M 84 84 L 88 46 L 100 36 L 112 46 L 116 84 Z" fill="#090807" stroke="#c99e52" strokeWidth="2" />
        <line x1="46" y1="160" x2="62" y2="36" stroke="#e26d28" strokeWidth="3.8" />
        <line x1="154" y1="160" x2="138" y2="36" stroke="#a855f7" strokeWidth="3.8" />
      </svg>
    );
  }
  if (artType === 'shadow') {
    return (
      <svg viewBox="0 0 200 200" className={`w-36 h-36 sm:w-44 sm:h-44 ${shakeClass}`}>
        <circle cx="100" cy="96" r="54" fill="none" stroke="#a855f7" strokeWidth="1.8" strokeDasharray="6 5" opacity="0.7" />
        <ellipse cx="100" cy="56" rx="18" ry="20" fill="#181224" stroke="#c084fc" strokeWidth="2" />
        <ellipse cx="93" cy="55" rx="2.5" ry="1.8" fill="#c084fc" />
        <ellipse cx="107" cy="55" rx="2.5" ry="1.8" fill="#c084fc" />
        <path d="M 64 88 Q 100 78 136 88 L 128 162 L 72 162 Z" fill="#120d1d" stroke="#a855f7" strokeWidth="2" />
        <line x1="56" y1="164" x2="40" y2="54" stroke="#c084fc" strokeWidth="3.5" />
      </svg>
    );
  }
  if (artType === 'raid') {
    return (
      <svg viewBox="0 0 200 200" className={`w-36 h-36 sm:w-44 sm:h-44 ${shakeClass}`}>
        <circle cx="100" cy="96" r="64" fill="none" stroke="#e26d28" strokeWidth="2" strokeDasharray="8 4" />
        <path d="M 36 168 L 58 76 L 142 76 L 164 168 Z" fill="#1c110d" stroke="#e26d28" strokeWidth="2.4" />
        <path d="M 74 76 L 68 32 L 100 48 L 132 32 L 126 76 Z" fill="#110b09" stroke="#c99e52" strokeWidth="2" />
        <line x1="84" y1="60" x2="116" y2="60" stroke="#fb923c" strokeWidth="4" />
        <line x1="158" y1="170" x2="176" y2="26" stroke="#c99e52" strokeWidth="5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 200" className={`w-36 h-36 sm:w-44 sm:h-44 ${shakeClass}`}>
      <circle cx="100" cy="82" r="48" fill="none" stroke="#e26d28" strokeWidth="2.5" opacity="0.85" />
      <path d="M 48 162 L 68 88 L 132 88 L 152 162 Z" fill="#14110f" stroke="#c99e52" strokeWidth="2" />
      <path d="M 82 88 L 82 55 L 90 44 L 100 52 L 110 44 L 118 55 L 118 88 Z" fill="#1c1917" stroke="#c99e52" strokeWidth="2" />
      <line x1="88" y1="68" x2="112" y2="68" stroke="#e26d28" strokeWidth="3.5" />
      <path d="M 142 166 L 142 30" stroke="#e26d28" strokeWidth="4.5" strokeLinecap="round" />
      <line x1="126" y1="126" x2="158" y2="126" stroke="#c99e52" strokeWidth="3.2" />
    </svg>
  );
}

export function BattleArena({
  state,
  stats,
  battle,
  onSelectBoss,
  onStartShadowDuel,
  onAction,
  onRestartBattle,
  onActivateBuff,
  onStrikeWeeklyRaid,
  onClaimWeeklyRaid,
}: BattleArenaProps) {
  const [arenaTab, setArenaTab] = useState<'world' | 'raid' | 'shadow'>(
    battle.mode === 'shadow' ? 'shadow' : 'world'
  );

  const shadowBoss = createShadowRivalBoss(state);
  const boss =
    battle.mode === 'shadow'
      ? shadowBoss
      : BOSS_CATALOG.find((b) => b.id === battle.activeBossId) || BOSS_CATALOG[0];

  const bossHpPct = Math.max(0, Math.round((battle.bossHp / battle.bossMaxHp) * 100));
  const playerHpPct = Math.max(0, Math.round((battle.playerHp / battle.playerMaxHp) * 100));
  const physique = getCharacterPhysiqueStage(state);

  const raid = state.weeklyRaid;
  const raidTemplate =
    WEEKLY_RAID_BOSSES.find((r) => r.id === raid.bossId) || WEEKLY_RAID_BOSSES[0];
  const raidHpPct = Math.max(0, Math.round((raid.bossHp / Math.max(1, raid.bossMaxHp)) * 100));
  const today = getTodayIsoDate();
  const shadowCompletedToday = state.shadowDuelCompletedDate === today;

  const fx = battle.lastActionFx;
  const bossWasHit = Boolean(fx && fx.kind !== 'heal');
  const playerLunging = Boolean(fx && fx.kind !== 'heal');

  const fxAuraColor =
    fx?.kind === 'fire'
      ? '#e26d28'
      : fx?.kind === 'frost'
      ? '#38bdf8'
      : fx?.kind === 'poison'
      ? '#34d399'
      : fx?.kind === 'lightning'
      ? '#fbbf24'
      : fx?.kind === 'shadow'
      ? '#c084fc'
      : '#e0d8c8';

  const buffRecipes = POTION_RECIPES.filter((r) => Boolean(r.buffId));
  const activeBuffRecipe = buffRecipes.find((r) => r.buffId === state.activeBattleBuff);

  return (
    <div className="space-y-6">
      {/* Arena Mode Switcher */}
      <div className="souls-panel rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 bg-[#090807] p-1 rounded-xl border border-[#3d3326]">
            <button
              type="button"
              onClick={() => {
                setArenaTab('world');
                if (battle.mode === 'shadow') {
                  onSelectBoss(state.activeBossId);
                }
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                arenaTab === 'world'
                  ? 'bg-[#1d1814] text-[#c99e52] border border-[#c99e52]/55'
                  : 'text-[#9a8f7e] hover:text-[#e0d8c8]'
              }`}
            >
              Boss Dunia (5 Tahap)
            </button>
            <button
              type="button"
              onClick={() => setArenaTab('raid')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                arenaTab === 'raid'
                  ? 'bg-[#1d1814] text-[#e26d28] border border-[#e26d28]/55'
                  : 'text-[#9a8f7e] hover:text-[#e0d8c8]'
              }`}
            >
              Raid Mingguan (Cinder Raid)
            </button>
            <button
              type="button"
              onClick={() => {
                setArenaTab('shadow');
                onStartShadowDuel();
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                arenaTab === 'shadow'
                  ? 'bg-[#1d1814] text-purple-300 border border-purple-500/55'
                  : 'text-[#9a8f7e] hover:text-[#e0d8c8]'
              }`}
            >
              Duel Bayangan (Hollow Self)
            </button>
          </div>

          <div className="text-xs font-mono text-[#9a8f7e]">
            Elemen Kamu:{' '}
            <strong className={ELEMENT_COLOR[stats.primaryElement]}>
              {stats.primaryElement.toUpperCase()}
            </strong>
          </div>
        </div>

        {/* Mode 1: World Boss Selector */}
        {arenaTab === 'world' && (
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {BOSS_CATALOG.map((b) => {
              const isSelected = b.id === boss.id && battle.mode !== 'shadow';
              const isDefeated = state.defeatedBossIds.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSelectBoss(b.id)}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1d1814] border-[#e26d28]'
                      : 'bg-[#090807] border-[#3d3326] hover:border-[#c99e52]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                    <span className="text-[#c99e52]">{b.tierLabel.split('·')[0]}</span>
                    {isDefeated && <span className="text-emerald-400 font-bold">SLAIN</span>}
                  </div>
                  <div className="font-[var(--font-display)] text-xs font-bold text-[#e0d8c8] truncate mt-1">
                    {b.name}
                  </div>
                  <div className="text-[11px] text-[#9a8f7e] mt-0.5">
                    Lemah:{' '}
                    <span className={ELEMENT_COLOR[b.weakness]}>{b.weakness.toUpperCase()}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Mode 2: Weekly Raid Boss ("Cinder Raid") */}
        {arenaTab === 'raid' && (
          <div className="bg-[#090807] border border-[#e26d28]/45 rounded-xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-4 flex flex-col items-center text-center">
              <BossArtwork artType="raid" hit={false} />
              <div className="text-[11px] font-mono text-[#c99e52] mt-1">
                Minggu {raid.weekKey} · Kelemahan {raidTemplate.weakness.toUpperCase()}
              </div>
            </div>

            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-[#e26d28] font-medium">{raid.bossTitle}</p>
                  <h2 className="font-[var(--font-decorative)] text-xl font-bold text-[#e0d8c8]">
                    {raid.bossName}
                  </h2>
                </div>
                <span className="font-mono text-xs text-red-400 tabular-nums">
                  {raid.bossHp.toLocaleString()} / {raid.bossMaxHp.toLocaleString()} HP
                </span>
              </div>

              <div className="souls-bar-track h-4 rounded-sm">
                <div
                  className="h-full bg-gradient-to-r from-[#590d0d] via-[#e26d28] to-[#fbbf24] transition-all duration-300"
                  style={{ width: `${raidHpPct}%` }}
                />
              </div>

              <p className="text-xs text-[#9a8f7e] leading-relaxed">
                {raidTemplate.curseDescription} Total damage kamu minggu ini:{' '}
                <strong className="text-[#c99e52] font-mono">{raid.totalDamageDealt} DMG</strong>
                {raid.regenEvents > 0 && (
                  <span className="text-red-400 ml-2">
                    (Tercatat {raid.regenEvents}x regenerasi akibat absen)
                  </span>
                )}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#3d3326]/70">
                <div className="text-xs font-mono text-[#c99e52]">
                  Hadiah Kemenangan: +{raidTemplate.rewardExp} EXP · +{raidTemplate.rewardSouls} Souls · +2 Flask · Bahan Alkimia
                </div>

                {raid.bossHp <= 0 ? (
                  raid.rewardClaimed ? (
                    <span className="text-xs font-bold text-emerald-400">
                      Peti Raid Minggu Ini Sudah Diklaim
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={onClaimWeeklyRaid}
                      className="min-h-[40px] px-4 py-2 rounded-lg bg-[#c99e52] hover:brightness-110 text-[#090807] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Gift className="w-4 h-4" />
                      <span>Klaim Peti Raid Mingguan</span>
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    disabled={state.attackCharges < 1}
                    onClick={onStrikeWeeklyRaid}
                    className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
                      state.attackCharges >= 1
                        ? 'bg-[#e26d28] hover:brightness-110 text-[#090807] cursor-pointer'
                        : 'bg-[#14110f] text-[#9a8f7e]/60 border border-[#3d3326] cursor-not-allowed'
                    }`}
                  >
                    <Swords className="w-4 h-4" />
                    <span>
                      Serang Raid (1 CHG · ~{stats.totalAtk * 3 + 40} DMG)
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Mode 3: Shadow Mirror Duel Info Strip */}
        {arenaTab === 'shadow' && (
          <div className="bg-[#090807] border border-purple-500/40 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-purple-400 shrink-0" />
              <div>
                <span className="font-bold text-purple-300">
                  Duel Bayangan Harian vs {shadowBoss.name}
                </span>
                <p className="text-[#9a8f7e]">
                  Versi bayanganmu mencatat kekuatan lama (Lv.{state.shadowSnapshot.level} ·{' '}
                  {state.shadowSnapshot.totalAtk} ATK). Kalahkan untuk membuktikan progresmu!
                </p>
              </div>
            </div>
            <span className="font-mono text-xs text-purple-300">
              {shadowCompletedToday
                ? `Selesai Hari Ini (Menang Total ${state.totalShadowDuelsWon}x)`
                : 'Bonus Harian: +90 EXP · +220 Souls · +1 Abyssal Ash'}
            </span>
          </div>
        )}
      </div>

      {/* Main Animated Battle Arena (Shown for World Boss & Shadow Duel) */}
      {arenaTab !== 'raid' && (
        <div className="souls-panel-gold rounded-xl p-5 sm:p-6 relative overflow-hidden">
          {/* Arena Stage Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3d3326] pb-3 mb-4">
            <div>
              <p className="text-xs text-red-400 font-semibold">
                {boss.regionName} · Giliran #{battle.turnCount}
              </p>
              <h1 className="font-[var(--font-decorative)] text-xl sm:text-2xl font-bold text-[#e0d8c8]">
                {boss.name}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <span className="text-[#e26d28]">Charge: {state.attackCharges} CHG</span>
              <span className="text-[#9a8f7e]">|</span>
              <span className="text-amber-300">Estus Flask: {state.estusFlasks}</span>
            </div>
          </div>

          {/* Potion Buff Bar */}
          <div className="mb-4 p-3 rounded-xl bg-[#090807] border border-[#3d3326] flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs">
              <span className="font-semibold text-[#c99e52]">Ramuan Buff Pertarungan: </span>
              <span className="text-[#e0d8c8]">
                {activeBuffRecipe ? activeBuffRecipe.name : 'Tidak ada buff aktif'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {buffRecipes.map((rec) => {
                const buffId = rec.buffId as BattleBuffId;
                const count = state.potionInventory?.[buffId] || 0;
                const isActive = state.activeBattleBuff === buffId;
                return (
                  <button
                    key={rec.id}
                    type="button"
                    disabled={count <= 0 || isActive}
                    onClick={() => onActivateBuff(buffId)}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-[11px] font-semibold border whitespace-nowrap ${
                      isActive
                        ? 'bg-emerald-950/60 border-emerald-400 text-emerald-300'
                        : count > 0
                        ? 'bg-[#1d1814] hover:bg-[#c99e52]/20 border-[#c99e52]/60 text-[#c99e52] cursor-pointer'
                        : 'bg-[#110f0d] border-[#3d3326] text-[#9a8f7e]/60 cursor-not-allowed'
                    }`}
                  >
                    {isActive
                      ? `${rec.name.split(' ')[0]} Aktif`
                      : `Pakai ${rec.name.split(' ')[0]} (${count})`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visual Combat Stage: Player Fighter vs Boss */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-[#090807]/90 border border-[#3d3326] rounded-xl p-4 sm:p-6 relative">
            {/* Left Fighter: Player CharacterPaperdoll */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="w-full mb-2">
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-[#e0d8c8] font-bold">
                    {state.charName} (Lv.{state.level})
                  </span>
                  <span className="text-red-400 tabular-nums">
                    {battle.playerHp} / {battle.playerMaxHp} HP
                  </span>
                </div>
                <div className="souls-bar-track h-3 rounded-sm">
                  <div
                    className="h-full bg-gradient-to-r from-[#5c1111] to-[#c92a2a] transition-all duration-300"
                    style={{ width: `${playerHpPct}%` }}
                  />
                </div>
              </div>

              <div className="w-40 h-48 sm:w-44 sm:h-52 flex items-center justify-center relative">
                <CharacterPaperdoll
                  key={`fighter-${fx?.id ?? 0}`}
                  equipped={state.equipped}
                  isEmbered={stats.isEmbered}
                  level={state.level}
                  physiqueStage={physique.stage}
                  lunging={playerLunging}
                  className="w-full h-full"
                />
                {fx?.kind === 'heal' && (
                  <div
                    key={`heal-${fx.id}`}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none damage-float font-mono text-lg font-extrabold text-emerald-400"
                  >
                    {fx.damageText}
                  </div>
                )}
              </div>

              <div className="text-[11px] font-mono text-[#9a8f7e] mt-1">
                ATK {stats.totalAtk} · DEF {stats.totalDef} · CRIT {stats.critChance}%
              </div>
            </div>

            {/* Center VS & Combat Indicator */}
            <div className="md:col-span-2 flex flex-col items-center justify-center text-center gap-2">
              <div className="w-11 h-11 rounded-full bg-[#14110f] border border-[#c99e52]/50 flex items-center justify-center text-[#c99e52]">
                <Swords className="w-5 h-5" />
              </div>
              <p className="text-[11px] font-[var(--font-lore)] italic text-[#9a8f7e]">
                {battle.turnCount % 3 === 0
                  ? 'Lawan bersiap menyerang keras!'
                  : 'Giliran bertarung'}
              </p>
            </div>

            {/* Right Opponent: Boss + Slash FX + Floating Damage + Active Statuses */}
            <div className="md:col-span-5 flex flex-col items-center relative">
              <div className="w-full mb-2">
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-[#c99e52] font-bold truncate">{boss.name}</span>
                  <span className="text-red-400 tabular-nums shrink-0" data-testid="battle-boss-hp">
                    {battle.bossHp} / {battle.bossMaxHp} HP
                  </span>
                </div>
                <div className="souls-bar-track h-3.5 rounded-sm">
                  <div
                    className="h-full bg-gradient-to-r from-[#590d0d] via-[#8c241b] to-[#dc2626] transition-all duration-300"
                    style={{ width: `${bossHpPct}%` }}
                  />
                </div>
              </div>

              <div className="w-44 h-48 sm:w-48 sm:h-52 flex items-center justify-center relative">
                <BossArtwork key={`boss-${fx?.id ?? 0}`} artType={boss.artType} hit={bossWasHit} />

                {bossWasHit && fx && (
                  <svg
                    key={`fx-${fx.id}`}
                    viewBox="0 0 120 120"
                    className="absolute inset-0 w-full h-full pointer-events-none slash-fx"
                  >
                    <path
                      d="M 18 96 Q 60 52 104 20"
                      fill="none"
                      stroke={fxAuraColor}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <circle cx="62" cy="58" r="24" fill={fxAuraColor} opacity="0.22" />
                  </svg>
                )}

                {bossWasHit && fx?.damageText && (
                  <div
                    key={`dmg-${fx.id}`}
                    className={`absolute top-4 inset-x-0 text-center pointer-events-none damage-float font-[var(--font-display)] font-extrabold ${
                      fx.isCrit ? 'text-2xl text-[#fbbf24]' : 'text-xl text-red-400'
                    }`}
                  >
                    {fx.damageText}
                    {fx.statusApplied && (
                      <div className="text-xs font-mono text-emerald-300 mt-0.5">
                        +{fx.statusApplied}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Boss Elemental Info & Active Status Effects */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1 min-h-[26px]">
                <span className="text-[11px] font-mono text-[#9a8f7e]">
                  Lemah:{' '}
                  <strong className={ELEMENT_COLOR[boss.weakness]}>
                    {boss.weakness.toUpperCase()}
                  </strong>
                </span>
                {battle.bossEffects.map((eff) => {
                  const badge = STATUS_BADGE[eff.type];
                  return (
                    <span
                      key={eff.type}
                      className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${badge.color}`}
                    >
                      {badge.label} ({eff.turnsRemaining}T)
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Victory / Defeat Overlay Card */}
            {(battle.status === 'victory' || battle.status === 'defeat') && (
              <div className="md:col-span-12 mt-2 p-5 rounded-xl bg-[#14110f] border border-[#c99e52] text-center space-y-3">
                {battle.status === 'victory' ? (
                  <>
                    <div className="font-[var(--font-decorative)] text-2xl font-bold text-[#c99e52]">
                      HEIR OF FIRE DESTROYED
                    </div>
                    <p className="text-sm text-[#e0d8c8]">
                      {boss.name} berhasil ditaklukkan! Hadiah: +{boss.rewardExp} EXP, +
                      {boss.rewardSouls} Souls.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="font-[var(--font-decorative)] text-2xl font-bold text-red-400">
                      YOU DIED — BANGKIT KEMBALI
                    </div>
                    <p className="text-sm text-[#9a8f7e]">
                      Jangan menyerah! Lakukan workout untuk naik level, racik ramuan di Nutrisi, lalu tantang lagi.
                    </p>
                  </>
                )}
                <button
                  type="button"
                  onClick={onRestartBattle}
                  className="min-h-[42px] px-6 py-2 rounded-lg bg-[#c99e52] hover:brightness-110 text-[#090807] font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Tantang Ulang Arena
                </button>
              </div>
            )}
          </div>

          {/* Player Equipped Status Effect Procs Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9a8f7e]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#e0d8c8]">Efek Aktif dari Itemmu:</span>
              {stats.statusProcs.length === 0 ? (
                <span className="italic">
                  Belum ada efek elemen/status. Pasang Charm atau Rune di tab Armory!
                </span>
              ) : (
                stats.statusProcs.map((p, idx) => (
                  <span
                    key={`${p.type}-${idx}`}
                    className="font-mono text-[11px] text-[#c99e52]"
                  >
                    {p.type.toUpperCase()} ({p.chance}%)
                  </span>
                ))
              )}
            </div>
            <span>Serangan Lawan berikutnya: ~{boss.baseAtk} DMG</span>
          </div>

          {/* 5 Battle Action Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-4">
            <button
              type="button"
              disabled={battle.status !== 'fighting'}
              onClick={() => onAction('light')}
              className="min-h-[58px] p-3 rounded-xl bg-[#14110f] hover:bg-[#1d1814] disabled:opacity-50 border border-[#3d3326] hover:border-[#c99e52] text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#e0d8c8]">
                <span>Light Strike</span>
                <Swords className="w-3.5 h-3.5 text-[#c99e52]" />
              </div>
              <div className="text-[11px] font-mono text-[#9a8f7e] mt-1">
                Gratis · {stats.totalAtk} DMG
              </div>
            </button>

            <button
              type="button"
              disabled={battle.status !== 'fighting' || state.attackCharges < 1}
              onClick={() => onAction('heavy')}
              className="min-h-[58px] p-3 rounded-xl bg-[#14110f] hover:bg-[#1d1814] disabled:opacity-50 border border-[#3d3326] hover:border-[#e26d28] text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#e0d8c8]">
                <span>Heavy Cleave</span>
                <Zap className="w-3.5 h-3.5 text-[#e26d28]" />
              </div>
              <div className="text-[11px] font-mono text-[#e26d28] mt-1">1 CHG · 1.85x DMG</div>
            </button>

            <button
              type="button"
              disabled={battle.status !== 'fighting' || state.attackCharges < 2}
              onClick={() => onAction('elemental_art')}
              className="min-h-[58px] p-3 rounded-xl bg-[#25130b] hover:bg-[#331a0f] disabled:opacity-50 border border-[#e26d28]/60 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#fbbf24]">
                <span>Elemental Art</span>
                {stats.primaryElement === 'frost' ? (
                  <Snowflake className="w-3.5 h-3.5 text-sky-400" />
                ) : stats.primaryElement === 'poison' ? (
                  <Skull className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Flame className="w-3.5 h-3.5 text-[#e26d28]" />
                )}
              </div>
              <div className="text-[11px] font-mono text-[#c99e52] mt-1">2 CHG · 2.75x + Status</div>
            </button>

            <button
              type="button"
              disabled={battle.status !== 'fighting'}
              onClick={() => onAction('guard')}
              className="min-h-[58px] p-3 rounded-xl bg-[#14110f] hover:bg-[#1d1814] disabled:opacity-50 border border-[#3d3326] hover:border-emerald-500/60 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                <span>Guard &amp; Counter</span>
                <Shield className="w-3.5 h-3.5" />
              </div>
              <div className="text-[11px] font-mono text-[#9a8f7e] mt-1">-65% DMG Masuk</div>
            </button>

            <button
              type="button"
              disabled={battle.status !== 'fighting' || state.estusFlasks <= 0}
              onClick={() => onAction('heal')}
              className="col-span-2 sm:col-span-1 min-h-[58px] p-3 rounded-xl bg-amber-950/30 hover:bg-amber-950/50 disabled:opacity-50 border border-amber-500/50 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                <span>Estus Flask</span>
                <FlaskConical className="w-3.5 h-3.5" />
              </div>
              <div className="text-[11px] font-mono text-amber-200/80 mt-1">
                Sisa {state.estusFlasks} · +45% HP
              </div>
            </button>
          </div>

          {/* Combat Chronicle Log */}
          <div className="mt-4 bg-[#090807] border border-[#3d3326] rounded-lg p-3 max-h-36 overflow-y-auto space-y-1">
            {battle.logs.map((log) => (
              <p
                key={log.id}
                className={`text-xs sm:text-sm font-[var(--font-lore)] ${
                  log.tone === 'crit'
                    ? 'text-[#fbbf24] font-semibold'
                    : log.tone === 'element'
                    ? 'text-[#e26d28]'
                    : log.tone === 'status'
                    ? 'text-emerald-400'
                    : log.tone === 'danger'
                    ? 'text-red-400'
                    : log.tone === 'heal'
                    ? 'text-sky-300'
                    : log.tone === 'victory'
                    ? 'text-[#c99e52] font-bold'
                    : 'text-[#e0d8c8]/90'
                }`}
              >
                <Sparkles className="w-3 h-3 inline mr-1.5 opacity-60" />
                {log.text}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
