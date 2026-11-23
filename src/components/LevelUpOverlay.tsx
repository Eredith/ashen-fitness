import { getLevelEmblemMeta } from '../utils/rpgEngine';
import { LevelEmblem } from './LevelEmblem';

export interface LevelUpCeremonyData {
  id: number;
  newLevel: number;
  levelsGained: number;
  unspentStatPoints: number;
  emblemEvolved: boolean;
}

interface LevelUpOverlayProps {
  ceremony: LevelUpCeremonyData | null;
}

export function LevelUpOverlay({ ceremony }: LevelUpOverlayProps) {
  if (!ceremony) return null;

  const meta = getLevelEmblemMeta(ceremony.newLevel);

  return (
    <div
      key={`levelup-${ceremony.id}`}
      role="status"
      aria-live="polite"
      data-testid="levelup-ceremony-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none levelup-backdrop-anim bg-black/75"
    >
      {/* Expanding Abyssal Ember Shockwave */}
      <div className="absolute w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full bg-[radial-gradient(circle,rgba(226,109,40,0.45)_0%,rgba(201,158,82,0.2)_42%,transparent_72%)] levelup-shockwave-anim" />

      {/* Rotating Runic Ring */}
      <svg
        viewBox="0 0 260 260"
        className="absolute w-72 h-72 sm:w-96 sm:h-96 opacity-55"
        aria-hidden="true"
      >
        <g className="rune-orbit" style={{ transformOrigin: '130px 130px' }}>
          <circle
            cx="130"
            cy="130"
            r="112"
            fill="none"
            stroke="#c99e52"
            strokeWidth="1.2"
            strokeDasharray="6 10"
          />
          <circle
            cx="130"
            cy="130"
            r="94"
            fill="none"
            stroke="#e26d28"
            strokeWidth="1.4"
            strokeDasharray="2 8"
          />
        </g>
      </svg>

      {/* Main Soulsborne Dark Center Band */}
      <div className="relative w-full py-10 sm:py-14 px-4 text-center bg-gradient-to-r from-transparent via-[#090807]/96 to-transparent shadow-[0_0_80px_rgba(0,0,0,0.95)]">
        {/* Top Expanding Filigree Line */}
        <div className="mx-auto max-w-4xl h-[1px] bg-gradient-to-r from-transparent via-[#c99e52] to-transparent levelup-line-anim mb-7" />

        {/* Crest Reveal */}
        <div className="inline-flex flex-col items-center justify-center levelup-crest-anim mb-3">
          <div className="scale-150 mb-3">
            <LevelEmblem level={ceremony.newLevel} isEmbered />
          </div>
        </div>

        {/* Epic Dark Souls Typography */}
        <div className="levelup-title-anim font-[var(--font-decorative)] text-2xl sm:text-4xl md:text-5xl font-bold text-[#c99e52] uppercase drop-shadow-[0_4px_24px_rgba(226,109,40,0.65)]">
          {ceremony.emblemEvolved
            ? `EMBER ASCENDED · LV. ${ceremony.newLevel}`
            : `SOUL STRENGTHENED · LV. ${ceremony.newLevel}`}
        </div>

        <p className="font-[var(--font-lore)] italic text-base sm:text-xl text-[#e0d8c8] mt-3 drop-shadow">
          {ceremony.emblemEvolved
            ? `Emblem Berevolusi Menjadi ${meta.rankName} · +${ceremony.unspentStatPoints} Poin Stat Gratis`
            : `${meta.rankName} · +${ceremony.unspentStatPoints} Poin Stat Gratis Menunggu di Bonfire`}
        </p>

        {/* Bottom Expanding Filigree Line */}
        <div className="mx-auto max-w-4xl h-[1px] bg-gradient-to-r from-transparent via-[#e26d28]/90 to-transparent levelup-line-anim mt-7" />
      </div>
    </div>
  );
}
