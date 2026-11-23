import { getLevelEmblemMeta } from '../utils/rpgEngine';

interface LevelEmblemProps {
  level: number;
  isEmbered?: boolean;
  showRankHint?: boolean;
}

export function LevelEmblem({
  level,
  isEmbered = true,
  showRankHint = false,
}: LevelEmblemProps) {
  const meta = getLevelEmblemMeta(level);
  const tier = meta.tier;

  const palette = [
    // Tier 0: Lv 1-4 Ashen Initiate (Weathered Iron)
    {
      outer: '#78716c',
      inner: '#1c1917',
      accent: isEmbered ? '#e26d28' : '#a8a29e',
      text: '#e0d8c8',
      glow: 'none',
    },
    // Tier 1: Lv 5-9 Bronze Ember (Forged Bronze)
    {
      outer: '#cd7f32',
      inner: '#24160b',
      accent: '#f59e0b',
      text: '#fde68a',
      glow: 'drop-shadow(0 0 6px rgba(245, 158, 11, 0.35))',
    },
    // Tier 2: Lv 10-14 Crimson Oath (Crimson & Gold)
    {
      outer: '#c99e52',
      inner: '#2b0d0b',
      accent: '#ef4444',
      text: '#fef3c7',
      glow: 'drop-shadow(0 0 8px rgba(239, 68, 68, 0.4))',
    },
    // Tier 3: Lv 15-19 Silver Vanguard (Silver & Gold Crown)
    {
      outer: '#e2e8f0',
      inner: '#171923',
      accent: '#fbbf24',
      text: '#ffffff',
      glow: 'drop-shadow(0 0 9px rgba(226, 232, 240, 0.45))',
    },
    // Tier 4: Lv 20-24 Abyssal Champion (Arcane Violet & Gold)
    {
      outer: '#a855f7',
      inner: '#190d29',
      accent: '#fbbf24',
      text: '#f3e8ff',
      glow: 'drop-shadow(0 0 10px rgba(168, 85, 247, 0.55))',
    },
    // Tier 5: Lv 25+ Lord of Cinder (Radiant Sun-Crown)
    {
      outer: '#fbbf24',
      inner: '#2a0f05',
      accent: '#fb923c',
      text: '#fffbeb',
      glow: 'drop-shadow(0 0 12px rgba(251, 191, 36, 0.65))',
    },
  ][tier];

  const titleText = meta.nextEvolutionLevel
    ? `Emblem Lv. ${level} · ${meta.rankName} (Evolusi desain berikutnya di Lv. ${meta.nextEvolutionLevel})`
    : `Emblem Lv. ${level} · ${meta.rankName} (Tier Maksimal)`;

  return (
    <span
      className="inline-flex items-center gap-2 align-middle"
      title={titleText}
      data-testid="progressive-level-emblem"
      data-emblem-tier={tier}
    >
      <svg
        viewBox="0 0 56 56"
        className="w-11 h-11 shrink-0"
        style={{ filter: palette.glow }}
        role="img"
        aria-label={titleText}
      >
        {/* Tier 5 Sunburst Rays (Lv 25+) */}
        {tier >= 5 && (
          <g stroke={palette.outer} strokeWidth="2" strokeLinecap="round" opacity="0.9">
            <line x1="28" y1="2" x2="28" y2="8" />
            <line x1="28" y1="48" x2="28" y2="54" />
            <line x1="2" y1="28" x2="8" y2="28" />
            <line x1="48" y1="28" x2="54" y2="28" />
            <line x1="9" y1="9" x2="14" y2="14" />
            <line x1="47" y1="9" x2="42" y2="14" />
            <line x1="9" y1="47" x2="14" y2="42" />
            <line x1="47" y1="47" x2="42" y2="42" />
          </g>
        )}

        {/* Tier 4 Arcane Halo Ring (Lv 20+) */}
        {tier >= 4 && (
          <circle
            cx="28"
            cy="28"
            r="23"
            fill="none"
            stroke={palette.accent}
            strokeWidth="1.2"
            strokeDasharray="3 3"
            opacity="0.8"
          />
        )}

        {/* Tier 2+ Side Wings (Lv 10+) */}
        {tier >= 2 && (
          <g fill={palette.accent} opacity="0.9">
            <polygon points="10,20 3,15 7,26 11,28" />
            <polygon points="46,20 53,15 49,26 45,28" />
          </g>
        )}

        {/* Tier 3+ Crown Spikes (Lv 15+) */}
        {tier >= 3 && (
          <polygon
            points="17,11 21,4 28,9 35,4 39,11"
            fill={palette.accent}
            stroke={palette.outer}
            strokeWidth="1"
          />
        )}

        {/* Main Shield / Crest Body (evolves shape per tier) */}
        {tier === 0 && (
          <polygon
            points="28,7 45,16 45,36 28,49 11,36 11,16"
            fill={palette.inner}
            stroke={palette.outer}
            strokeWidth="2.5"
          />
        )}

        {tier === 1 && (
          <>
            <polygon
              points="28,6 46,14 44,35 28,50 12,35 10,14"
              fill={palette.inner}
              stroke={palette.outer}
              strokeWidth="2.6"
            />
            <polygon
              points="28,11 41,17 39,33 28,44 17,33 15,17"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1"
              opacity="0.65"
            />
          </>
        )}

        {tier === 2 && (
          <>
            <polygon
              points="28,5 46,20 40,42 28,51 16,42 10,20"
              fill={palette.inner}
              stroke={palette.outer}
              strokeWidth="2.5"
            />
            <polygon
              points="28,10 41,22 36,39 28,45 20,39 15,22"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.2"
              opacity="0.8"
            />
          </>
        )}

        {tier >= 3 && (
          <>
            <polygon
              points="28,9 46,16 43,37 28,50 13,37 10,16"
              fill={palette.inner}
              stroke={palette.outer}
              strokeWidth="2.6"
            />
            <polygon
              points="28,13 41,19 39,35 28,44 17,35 15,19"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.4"
              opacity="0.85"
            />
          </>
        )}

        {/* Top Crest Gem / Ember Spark */}
        <polygon
          points="28,13 30.5,16.5 28,20 25.5,16.5"
          fill={palette.accent}
        />

        {/* Level Label Inside Emblem */}
        <text
          x="28"
          y="29.5"
          textAnchor="middle"
          fill={palette.accent}
          fontSize="7"
          fontWeight="700"
          fontFamily="monospace"
          letterSpacing="0.9"
        >
          LV
        </text>
        <text
          x="28"
          y="42"
          textAnchor="middle"
          fill={palette.text}
          fontSize="14"
          fontWeight="800"
          fontFamily="monospace"
        >
          {level}
        </text>
      </svg>

      {showRankHint && (
        <span className="flex flex-col leading-tight">
          <span className="text-xs font-bold text-[#c99e52] font-[var(--font-display)]">
            {meta.rankName}
          </span>
          <span className="text-[10px] font-mono text-[#9a8f7e]">
            {meta.nextEvolutionLevel
              ? `Evolusi Lv. ${meta.nextEvolutionLevel}`
              : 'Tier Maksimal'}
          </span>
        </span>
      )}
    </span>
  );
}
