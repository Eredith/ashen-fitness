import { useState } from 'react';
import { Award, Check, Lock, Shield, Sparkles, Swords } from 'lucide-react';
import { ACHIEVEMENT_CATALOG, ITEM_CATALOG } from '../data/gameData';
import { EquipSlot, GameItem, GameState } from '../types/rpg';
import { DerivedPlayerStats, getCharacterPhysiqueStage } from '../utils/rpgEngine';
import { CharacterPaperdoll } from './CharacterPaperdoll';

interface ArmoryAndAchievementsProps {
  state: GameState;
  stats: DerivedPlayerStats;
  onToggleEquip: (itemId: string) => void;
}

const SLOT_FILTER_OPTIONS: { key: 'all' | EquipSlot; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'weapon', label: 'Weapon' },
  { key: 'armor', label: 'Armor' },
  { key: 'helm', label: 'Helm' },
  { key: 'shield', label: 'Shield' },
  { key: 'charm', label: 'Charm' },
  { key: 'rune', label: 'Rune' },
];

function ExclusiveBadgeSvg({
  rarity,
  unlocked,
}: {
  rarity: 'bronze' | 'silver' | 'gold' | 'ember';
  unlocked: boolean;
}) {
  const stroke = !unlocked
    ? '#3d3326'
    : rarity === 'ember'
    ? '#e26d28'
    : rarity === 'gold'
    ? '#fbbf24'
    : rarity === 'silver'
    ? '#cbd5e1'
    : '#b45309';

  const fill = !unlocked
    ? '#14110f'
    : rarity === 'ember'
    ? '#431407'
    : rarity === 'gold'
    ? '#422006'
    : rarity === 'silver'
    ? '#1e293b'
    : '#27170b';

  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0">
      <polygon
        points="32,4 56,16 56,42 32,60 8,42 8,16"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.5"
      />
      <polygon
        points="32,12 48,21 48,38 32,51 16,38 16,21"
        fill="none"
        stroke={stroke}
        strokeWidth="1.2"
        opacity="0.7"
      />
      {unlocked ? (
        <path
          d="M32 18 L36 28 L46 29 L38 36 L40 46 L32 40 L24 46 L26 36 L18 29 L28 28 Z"
          fill={stroke}
        />
      ) : (
        <circle cx="32" cy="32" r="6" fill="none" stroke="#3d3326" strokeWidth="2" />
      )}
    </svg>
  );
}

export function ArmoryAndAchievements({
  state,
  stats,
  onToggleEquip,
}: ArmoryAndAchievementsProps) {
  const [subTab, setSubTab] = useState<'bag' | 'codex' | 'achievements'>('bag');
  const [slotFilter, setSlotFilter] = useState<'all' | EquipSlot>('all');

  const ownedItems = ITEM_CATALOG.filter((i) => state.inventoryIds.includes(i.id));
  const filteredOwned =
    slotFilter === 'all' ? ownedItems : ownedItems.filter((i) => i.slot === slotFilter);

  const renderItemCard = (item: GameItem, isOwned: boolean) => {
    const isEquipped = state.equipped[item.slot] === item.id;
    const meetsReq = (state.attributes[item.reqStat] || 5) >= item.reqVal;

    return (
      <article
        key={item.id}
        className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-colors ${
          isEquipped
            ? 'bg-[#1d1814] border-[#c99e52]'
            : isOwned
            ? 'bg-[#090807] border-[#3d3326]'
            : 'bg-[#090807]/60 border-[#3d3326]/60 opacity-85'
        }`}
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
            <span className="text-[#c99e52] uppercase">
              {item.slot} · Tier {item.tier} · {item.element.toUpperCase()}
            </span>
            <span
              className={
                isEquipped
                  ? 'text-[#fbbf24] font-bold'
                  : isOwned
                  ? 'text-emerald-400 font-semibold'
                  : 'text-[#9a8f7e]'
              }
            >
              {isEquipped ? 'TERPASANG' : isOwned ? 'DIMILIKI' : 'TERKUNCI'}
            </span>
          </div>

          <h3 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#e0d8c8]">
            {item.name}
          </h3>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono tabular-nums text-[#e0d8c8]/90">
            {item.atk > 0 && <span>+{item.atk} ATK</span>}
            {item.def > 0 && <span className="text-emerald-400">+{item.def} DEF</span>}
            {item.hpBonus > 0 && <span className="text-red-300">+{item.hpBonus} HP</span>}
            {item.critBonus > 0 && <span className="text-[#e26d28]">+{item.critBonus}% Crit</span>}
            {item.expBonus > 0 && <span className="text-sky-300">+{item.expBonus}% EXP</span>}
          </div>

          {item.statusEffect && (
            <div className="text-xs font-mono text-emerald-300 bg-emerald-950/30 border border-emerald-700/40 rounded px-2.5 py-1">
              Efek {item.statusEffect.type.toUpperCase()} ({item.statusEffect.chance}% peluang · Power {item.statusEffect.power})
            </div>
          )}

          <p className="text-xs font-[var(--font-lore)] italic text-[#9a8f7e]">
            {item.lore}
          </p>
        </div>

        <div className="pt-2 border-t border-[#3d3326]/70 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className={meetsReq ? 'text-[#c99e52]' : 'text-red-400'}>
              Syarat: {item.reqStat} {item.reqVal}
            </span>
            {!isOwned && (
              <span className="text-[#9a8f7e] text-right">{item.unlockHint}</span>
            )}
          </div>

          {isOwned ? (
            <button
              type="button"
              onClick={() => onToggleEquip(item.id)}
              className={`w-full min-h-[38px] rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                isEquipped
                  ? 'bg-[#14110f] hover:bg-red-950/60 border border-[#c99e52]/60 text-[#c99e52]'
                  : meetsReq
                  ? 'bg-[#c99e52]/20 hover:bg-[#c99e52]/35 border border-[#c99e52] text-[#fbbf24]'
                  : 'bg-[#14110f] border border-red-900/60 text-red-400'
              }`}
            >
              {isEquipped
                ? 'Lepas Item'
                : meetsReq
                ? 'Pasang ke Karakter'
                : `Butuh ${item.reqStat} ${item.reqVal}`}
            </button>
          ) : (
            <div className="w-full min-h-[34px] rounded-lg bg-[#14110f] border border-[#3d3326] text-[#9a8f7e] text-[11px] flex items-center justify-center gap-1.5 px-2 text-center">
              <Lock className="w-3 h-3 shrink-0" />
              <span>{item.unlockHint}</span>
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Live Character Preview + Equipped 6 Slots */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 souls-panel-gold rounded-xl p-4 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between text-xs border-b border-[#3d3326] pb-2 mb-2">
            <span className="font-semibold text-[#c99e52]">Pratinjau Penampilan</span>
            <span className="font-mono text-[#9a8f7e]">Lv. {state.level}</span>
          </div>
          <div className="w-48 h-56 flex items-center justify-center">
            <CharacterPaperdoll
              equipped={state.equipped}
              isEmbered={stats.isEmbered}
              level={state.level}
              physiqueStage={getCharacterPhysiqueStage(state).stage}
              className="w-full h-full"
            />
          </div>
          <div className="w-full grid grid-cols-3 gap-1.5 text-center font-mono text-[11px] pt-2 border-t border-[#3d3326]">
            <div>
              <span className="text-[#9a8f7e]">ATK</span>{' '}
              <strong className="text-[#c99e52]">{stats.totalAtk}</strong>
            </div>
            <div>
              <span className="text-[#9a8f7e]">DEF</span>{' '}
              <strong className="text-emerald-400">{stats.totalDef}</strong>
            </div>
            <div>
              <span className="text-[#9a8f7e]">CRIT</span>{' '}
              <strong className="text-[#e26d28]">{stats.critChance}%</strong>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 souls-panel rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8] mb-1">
              6 Slot Perlengkapan (Weapons · Armor · Helm · Shield · Charm · Runes)
            </h2>
            <p className="text-xs text-[#9a8f7e] mb-4">
              Memasang item langsung mengubah wujud karaktermu serta menambahkan stats dan efek elemen/status di Battle Arena.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {(['weapon', 'armor', 'helm', 'shield', 'charm', 'rune'] as EquipSlot[]).map(
                (slot) => {
                  const eqId = state.equipped[slot];
                  const item = eqId ? ITEM_CATALOG.find((i) => i.id === eqId) : null;
                  return (
                    <div
                      key={slot}
                      className={`p-3 rounded-lg border flex flex-col justify-between gap-2 ${
                        item
                          ? 'bg-[#14110f] border-[#c99e52]/60'
                          : 'bg-[#090807] border-dashed border-[#3d3326]'
                      }`}
                    >
                      <div>
                        <div className="text-[10px] font-mono uppercase text-[#c99e52]">
                          Slot {slot}
                        </div>
                        <div className="text-xs font-bold text-[#e0d8c8] mt-0.5 truncate">
                          {item ? item.name : 'Kosong'}
                        </div>
                        {item && (
                          <div className="text-[10px] font-mono text-[#9a8f7e] mt-0.5">
                            {item.element.toUpperCase()} · +{item.atk} ATK / +{item.def} DEF
                          </div>
                        )}
                      </div>
                      {item && (
                        <button
                          type="button"
                          onClick={() => onToggleEquip(item.id)}
                          className="text-[11px] font-semibold text-red-300 hover:text-red-200 self-start cursor-pointer"
                        >
                          Lepas
                        </button>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation: Inventory vs Item Progression Codex vs Achievements */}
      <div className="souls-panel rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3d3326] pb-4 mb-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubTab('bag')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                subTab === 'bag'
                  ? 'bg-[#1d1814] text-[#c99e52] border border-[#c99e52]/60'
                  : 'bg-[#090807] text-[#9a8f7e] border border-[#3d3326]'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Inventory Kamu ({ownedItems.length}/{ITEM_CATALOG.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('codex')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                subTab === 'codex'
                  ? 'bg-[#1d1814] text-[#c99e52] border border-[#c99e52]/60'
                  : 'bg-[#090807] text-[#9a8f7e] border border-[#3d3326]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Progresi Semua Item ({ITEM_CATALOG.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('achievements')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                subTab === 'achievements'
                  ? 'bg-[#1d1814] text-[#c99e52] border border-[#c99e52]/60'
                  : 'bg-[#090807] text-[#9a8f7e] border border-[#3d3326]'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>
                Achievement & Badge ({state.unlockedAchievements.length}/{ACHIEVEMENT_CATALOG.length})
              </span>
            </button>
          </div>
        </div>

        {/* SUB-TAB 1: OWNED INVENTORY */}
        {subTab === 'bag' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {SLOT_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSlotFilter(opt.key)}
                  className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    slotFilter === opt.key
                      ? 'bg-[#c99e52]/20 text-[#c99e52] border border-[#c99e52]/50'
                      : 'bg-[#090807] text-[#9a8f7e] border border-[#3d3326]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {filteredOwned.length === 0 ? (
              <div className="p-8 rounded-xl bg-[#090807] border border-dashed border-[#3d3326] text-center space-y-2">
                <Sparkles className="w-7 h-7 text-[#9a8f7e] mx-auto" />
                <h3 className="font-[var(--font-display)] text-base font-bold text-[#e0d8c8]">
                  {ownedItems.length === 0
                    ? 'Tas Inventory Masih Kosong (Lv. 1 Deprived)'
                    : 'Belum ada item pada kategori slot ini'}
                </h3>
                <p className="text-xs text-[#9a8f7e] max-w-md mx-auto">
                  Selesaikan 1 Home Workout pemula untuk langsung membuka senjata pertamamu (Oathbreaker Wooden Club), atau klaim 1 hari defisit kalori untuk meraih Charm of First Ember!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredOwned.map((item) => renderItemCard(item, true))}
              </div>
            )}
          </div>
        )}

        {/* SUB-TAB 2: FULL ITEM PROGRESSION CODEX */}
        {subTab === 'codex' && (
          <div className="space-y-6">
            {[1, 2, 3, 4].map((tier) => {
              const tierItems = ITEM_CATALOG.filter((i) => i.tier === tier);
              return (
                <div key={tier} className="space-y-3">
                  <h3 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#c99e52]">
                    {tierItems[0]?.tierLabel}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tierItems.map((item) =>
                      renderItemCard(item, state.inventoryIds.includes(item.id))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SUB-TAB 3: EXCLUSIVE ACHIEVEMENTS & BADGES */}
        {subTab === 'achievements' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ACHIEVEMENT_CATALOG.map((ach) => {
              const unlocked = state.unlockedAchievements.includes(ach.id);
              return (
                <article
                  key={ach.id}
                  className={`p-4 rounded-xl border flex items-center gap-4 ${
                    unlocked
                      ? 'bg-[#1d1814] border-[#c99e52]/65'
                      : 'bg-[#090807]/70 border-[#3d3326] opacity-75'
                  }`}
                >
                  <ExclusiveBadgeSvg rarity={ach.rarity} unlocked={unlocked} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase text-[#c99e52]">
                        Badge: {ach.badgeName}
                      </span>
                      {unlocked ? (
                        <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Terbuka
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#9a8f7e]">Terkunci</span>
                      )}
                    </div>
                    <h3 className="font-[var(--font-display)] text-sm font-bold text-[#e0d8c8] mt-0.5">
                      {ach.title}
                    </h3>
                    <p className="text-xs text-[#9a8f7e] mt-1">{ach.description}</p>
                    <div className="text-[11px] font-mono text-[#e26d28] mt-1.5">
                      Hadiah: +{ach.expReward} EXP · +{ach.soulsReward} Souls
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
