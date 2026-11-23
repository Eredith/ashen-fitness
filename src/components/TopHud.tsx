import { Ghost, Menu, Shield, Swords, Zap } from 'lucide-react';
import { GameState } from '../types/rpg';
import { DerivedPlayerStats, expRequiredForLevel } from '../utils/rpgEngine';

interface TopHudProps {
  state: GameState;
  stats: DerivedPlayerStats;
  onOpenMobileMenu: () => void;
}

export function TopHud({ state, stats, onOpenMobileMenu }: TopHudProps) {
  const expNeeded = expRequiredForLevel(state.level);
  const expRemaining = Math.max(0, expNeeded - state.exp);
  const expPct = Math.min(100, Math.round((state.exp / expNeeded) * 100));
  const cleanTitle = state.charTitle.replace(/^Lv\.\s*\d+\s*/i, '');

  return (
    <header className="md:sticky md:top-0 z-20 bg-[#090807]/95 border-b border-[#3d3326] shadow-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Left: Mobile Menu Trigger + Character Status + EXP Bar */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Buka menu navigasi"
            className="lg:hidden min-h-[42px] min-w-[42px] rounded-lg bg-[#14110f] border border-[#3d3326] text-[#c99e52] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1 min-w-0 max-w-md">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-[var(--font-display)] font-bold text-sm sm:text-base text-[#e0d8c8] truncate">
                {state.charName}
              </span>
              <span className="text-xs font-[var(--font-lore)] italic text-[#9a8f7e]">
                · {cleanTitle}
              </span>
              <span
                className={`text-xs font-medium ${
                  stats.isEmbered ? 'text-[#e26d28]' : 'text-red-400'
                }`}
              >
                · {stats.isEmbered ? 'Embered' : 'Hollowing'}
              </span>
            </div>

            <div className="mt-1">
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums mb-0.5">
                <span className="text-[#c99e52] font-semibold">
                  EXP {state.exp} / {expNeeded}
                </span>
                <span className="text-[#9a8f7e]">
                  Sisa {expRemaining} EXP ke Lv. {state.level + 1}
                </span>
              </div>
              <div
                className="souls-bar-track h-2 rounded-sm"
                role="progressbar"
                aria-valuenow={state.exp}
                aria-valuemin={0}
                aria-valuemax={expNeeded}
                aria-label="Progress EXP menuju level berikutnya"
              >
                <div
                  className="h-full bg-gradient-to-r from-[#9a7432] via-[#c99e52] to-[#fbbf24] transition-all duration-300"
                  style={{ width: `${expPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Clean RPG Combat & Resource Strip */}
        <div className="flex items-center justify-between sm:justify-end gap-3 bg-[#14110f] border border-[#3d3326] px-3.5 py-2 rounded-lg text-xs font-mono tabular-nums shrink-0">
          <div className="flex items-center gap-1.5 text-[#e0d8c8]" title="Attack Power">
            <Swords className="w-3.5 h-3.5 text-[#c99e52]" />
            <span>{stats.totalAtk}</span>
          </div>
          <span className="text-[#3d3326]">|</span>
          <div className="flex items-center gap-1.5 text-[#e0d8c8]" title="Defense">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>{stats.totalDef}</span>
          </div>
          <span className="text-[#3d3326]">|</span>
          <div className="flex items-center gap-1.5 text-[#e26d28]" title="Attack Charges">
            <Zap className="w-3.5 h-3.5" />
            <span>{state.attackCharges} CHG</span>
          </div>
          <span className="text-[#3d3326]">|</span>
          <div className="flex items-center gap-1.5 text-[#c99e52]" title="Souls">
            <Ghost className="w-3.5 h-3.5" />
            <span data-testid="hud-souls-count">{state.souls.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
