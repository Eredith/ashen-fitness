import { ITEM_CATALOG } from '../data/gameData';
import { EquipSlot } from '../types/rpg';

interface CharacterPaperdollProps {
  equipped: Record<EquipSlot, string | null>;
  isEmbered: boolean;
  level: number;
  physiqueStage?: 0 | 1 | 2 | 3;
  lunging?: boolean;
  className?: string;
}

export function CharacterPaperdoll({
  equipped,
  isEmbered,
  level,
  physiqueStage = 0,
  lunging = false,
  className = '',
}: CharacterPaperdollProps) {
  const getItem = (slot: EquipSlot) =>
    equipped[slot] ? ITEM_CATALOG.find((i) => i.id === equipped[slot]) ?? null : null;

  const weapon = getItem('weapon');
  const armor = getItem('armor');
  const helm = getItem('helm');
  const shield = getItem('shield');
  const charm = getItem('charm');
  const rune = getItem('rune');

  const eyeColor = isEmbered ? '#e26d28' : '#8f8474';
  const shoulderDelta = physiqueStage === 3 ? 10 : physiqueStage === 2 ? 7 : physiqueStage === 1 ? 4 : 0;
  const waistDelta = physiqueStage >= 2 ? 4 : physiqueStage === 1 ? 2 : 0;
  const armThick = physiqueStage === 3 ? 3 : physiqueStage === 2 ? 2 : physiqueStage === 1 ? 1 : 0;

  const runeColor =
    rune?.visualStyle === 'poison_rune'
      ? '#34d399'
      : rune?.visualStyle === 'lightning_rune'
      ? '#38bdf8'
      : rune?.visualStyle === 'eclipse_rune'
      ? '#f97316'
      : '#c99e52';

  const charmColor =
    charm?.visualStyle === 'crimson_charm'
      ? '#dc2626'
      : charm?.visualStyle === 'ember_charm'
      ? '#e26d28'
      : '#c99e52';

  return (
    <svg
      viewBox="0 0 260 320"
      role="img"
      aria-label={`Karakter Human Level ${level}${armor ? ` memakai ${armor.name}` : ' tanpa baju'}`}
      className={`select-none ${lunging ? 'player-lunge' : 'character-idle'} ${className}`}
    >
      <defs>
        <radialGradient id="pedestalGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={isEmbered ? '#e26d28' : '#574b3c'} stopOpacity="0.45" />
          <stop offset="100%" stopColor="#090807" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="skinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={physiqueStage >= 2 ? '#b89072' : '#b0896d'} />
          <stop offset="100%" stopColor="#85624a" />
        </linearGradient>
        <linearGradient id="skinShadow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#946f56" />
          <stop offset="100%" stopColor="#6f503c" />
        </linearGradient>
      </defs>

      {/* Pedestal & Ember Glow */}
      <ellipse cx="130" cy="292" rx="74" ry="13" fill="#171310" stroke="#3d3326" strokeWidth="1.5" />
      <ellipse cx="130" cy="290" rx="54" ry="9" fill="url(#pedestalGlow)" />

      {/* STAGE 3 KNIGHT PHYSIQUE GOLDEN AURA */}
      {physiqueStage === 3 && (
        <ellipse
          cx="130"
          cy="145"
          rx="74"
          ry="108"
          fill="none"
          stroke="#e26d28"
          strokeWidth="1"
          strokeDasharray="3 5"
          opacity="0.4"
        />
      )}

      {/* RUNE ORBITING SIGIL LAYER (BEHIND CHARACTER) */}
      {rune && (
        <g className="rune-orbit" opacity="0.88">
          <circle
            cx="130"
            cy="150"
            r="84"
            fill="none"
            stroke={runeColor}
            strokeWidth="1.4"
            strokeDasharray="8 6"
          />
          <circle cx="130" cy="66" r="6" fill={runeColor} />
          <polygon points="130,56 135,66 130,76 125,66" fill="#fef08a" opacity="0.8" />
          <circle cx="214" cy="150" r="5" fill={runeColor} />
          <circle cx="46" cy="150" r="5" fill={runeColor} />
        </g>
      )}

      {/* CHARM AURA HALO */}
      {charm && (
        <circle
          cx="130"
          cy="140"
          r="66"
          fill={charmColor}
          opacity="0.08"
          stroke={charmColor}
          strokeWidth="1"
          strokeDasharray="4 4"
        />
      )}

      {/* ================================================================= */}
      {/* HUMAN CHARACTER BASE BODY (EVOLVES PHYSICALLY ACROSS STAGES 0..3) */}
      {/* ================================================================= */}
      <g stroke="#4a3525" strokeWidth="1.3" strokeLinejoin="round">
        {/* Hair / Scalp silhouette (when unhelmeted) */}
        {!helm && (
          <path
            d="M 110 66 Q 112 44 130 43 Q 148 44 150 66 Q 144 54 130 55 Q 116 54 110 66 Z"
            fill="#2b211b"
          />
        )}

        {/* Head */}
        <ellipse cx="130" cy="68" rx="18" ry="21" fill="url(#skinGrad)" />
        {/* Jawline & Nose shadow */}
        <path d="M 128 66 L 130 74 L 132 74" fill="none" stroke="#6b4b37" strokeWidth="1.2" />
        <path d="M 124 80 Q 130 82 136 80" fill="none" stroke="#6b4b37" strokeWidth="1.2" />
        {/* Eyes */}
        <ellipse cx="122.5" cy="67" rx="2.3" ry="1.6" fill={eyeColor} stroke="none" />
        <ellipse cx="137.5" cy="67" rx="2.3" ry="1.6" fill={eyeColor} stroke="none" />

        {/* Neck & Traps (broader traps at higher physique stages) */}
        <path
          d={`M 122 87 L 122 97 L ${106 - shoulderDelta * 0.6} 103 L ${154 + shoulderDelta * 0.6} 103 L 138 97 L 138 87 Z`}
          fill="url(#skinShadow)"
        />

        {/* Bare Torso (Progressive V-Taper Chest & Trim Waist) */}
        <path
          d={`M ${96 - shoulderDelta} 103 Q 130 97 ${164 + shoulderDelta} 103 L ${155 - waistDelta} 150 L ${150 - waistDelta} 180 L ${110 + waistDelta} 180 L ${105 + waistDelta} 150 Z`}
          fill="url(#skinGrad)"
        />
        {/* Pectoral & Abdominal Musculature (sharpens from Stage 0 -> 3) */}
        {!armor && (
          <g
            fill="none"
            stroke={physiqueStage >= 2 ? '#593c2a' : '#6b4c38'}
            strokeWidth={physiqueStage >= 2 ? '1.6' : '1.2'}
            opacity={physiqueStage >= 1 ? '0.9' : '0.7'}
          >
            <path d={`M ${106 - shoulderDelta * 0.4} 122 Q 119 128 129 121`} />
            <path d={`M ${154 + shoulderDelta * 0.4} 122 Q 141 128 131 121`} />
            {physiqueStage >= 1 && (
              <>
                <path d={`M ${107 - shoulderDelta * 0.4} 112 Q 118 115 127 113`} opacity="0.55" />
                <path d={`M ${153 + shoulderDelta * 0.4} 112 Q 142 115 133 113`} opacity="0.55" />
              </>
            )}
            <line x1="130" y1="122" x2="130" y2="168" />
            <path d="M 119 138 Q 130 141 141 138" />
            <path d="M 120 151 Q 130 154 140 151" />
            {physiqueStage >= 2 && <path d="M 122 163 Q 130 166 138 163" />}
          </g>
        )}

        {/* Bare Arms & Hands (thicker biceps/forearms on higher physique stages) */}
        <path
          d={`M ${96 - shoulderDelta} 104 L ${74 - shoulderDelta * 0.4 - armThick} 146 L ${85 - shoulderDelta * 0.2 + armThick} 153 L ${104 - shoulderDelta * 0.5} 118 Z`}
          fill="url(#skinGrad)"
        />
        <path
          d={`M ${74 - shoulderDelta * 0.4 - armThick} 146 L ${68 - armThick * 0.5} 175 L ${79 + armThick * 0.5} 178 L ${85 - shoulderDelta * 0.2 + armThick} 153 Z`}
          fill="url(#skinShadow)"
        />
        <circle cx={72 - armThick * 0.2} cy="179" r={7 + armThick * 0.25} fill="url(#skinGrad)" />

        <path
          d={`M ${164 + shoulderDelta} 104 L ${186 + shoulderDelta * 0.4 + armThick} 146 L ${175 + shoulderDelta * 0.2 - armThick} 153 L ${156 + shoulderDelta * 0.5} 118 Z`}
          fill="url(#skinGrad)"
        />
        <path
          d={`M ${186 + shoulderDelta * 0.4 + armThick} 146 L ${192 + armThick * 0.5} 175 L ${181 - armThick * 0.5} 178 L ${175 + shoulderDelta * 0.2 - armThick} 153 Z`}
          fill="url(#skinShadow)"
        />
        <circle cx={188 + armThick * 0.2} cy="179" r={7 + armThick * 0.25} fill="url(#skinGrad)" />

        {/* Modest Starter Loincloth (Naked Deprived Look) */}
        <path
          d={`M ${108 + waistDelta} 177 L ${152 - waistDelta} 177 L ${156 - waistDelta * 0.5} 205 L 135 200 L 130 212 L 123 200 L ${104 + waistDelta * 0.5} 204 Z`}
          fill="#4b3b2c"
          stroke="#2d2219"
        />
        <rect
          x={107 + waistDelta}
          y="175"
          width={46 - waistDelta * 2}
          height="5"
          rx="2"
          fill="#3a2c20"
        />

        {/* Bare Legs & Feet */}
        <path d="M 109 203 L 103 246 L 106 286 L 120 286 L 124 244 L 127 204 Z" fill="url(#skinGrad)" />
        <path d="M 151 203 L 157 246 L 154 286 L 140 286 L 136 244 L 133 204 Z" fill="url(#skinGrad)" />
        {/* Knee & Quad contour */}
        <path d="M 110 245 Q 114 247 118 245" fill="none" stroke="#6b4c38" />
        <path d="M 142 245 Q 146 247 150 245" fill="none" stroke="#6b4c38" />
      </g>

      {/* ================================================================= */}
      {/* EQUIPPED ARMOR OVERLAY                                            */}
      {/* ================================================================= */}
      {armor?.visualStyle === 'linen_tunic' && (
        <g>
          <path
            d="M 94 102 L 166 102 L 160 185 L 100 185 Z"
            fill="#6b5e4d"
            stroke="#3d3326"
            strokeWidth="2"
          />
          <path d="M 122 102 L 130 116 L 138 102" fill="none" stroke="#c99e52" strokeWidth="1.5" />
          <rect x="102" y="166" width="56" height="7" fill="#463322" stroke="#c99e52" strokeWidth="1" />
        </g>
      )}

      {armor?.visualStyle === 'iron_chest' && (
        <g>
          <path
            d="M 90 100 L 170 100 L 162 184 L 98 184 Z"
            fill="#3b4252"
            stroke="#94a3b8"
            strokeWidth="2"
          />
          <path d="M 90 100 L 130 130 L 170 100" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
          {/* Pauldrons */}
          <path d="M 84 104 Q 96 92 108 106 L 94 124 Z" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M 176 104 Q 164 92 152 106 L 166 124 Z" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="100" y="165" width="60" height="8" fill="#1e293b" stroke="#c99e52" strokeWidth="1.4" />
        </g>
      )}

      {armor?.visualStyle === 'pontiff_chest' && (
        <g>
          <path
            d="M 86 98 L 174 98 L 170 212 L 90 212 Z"
            fill="#1e1b4b"
            stroke="#c99e52"
            strokeWidth="2"
          />
          <line x1="130" y1="98" x2="130" y2="212" stroke="#c99e52" strokeWidth="2" />
          <polygon points="130,114 142,132 130,150 118,132" fill="#312e81" stroke="#c084fc" strokeWidth="1.6" />
          <path d="M 82 102 Q 96 88 110 104 L 92 126 Z" fill="#312e81" stroke="#c99e52" strokeWidth="1.6" />
          <path d="M 178 102 Q 164 88 150 104 L 168 126 Z" fill="#312e81" stroke="#c99e52" strokeWidth="1.6" />
        </g>
      )}

      {/* ================================================================= */}
      {/* EQUIPPED CHARM PENDANT OVERLAY                                    */}
      {/* ================================================================= */}
      {charm && (
        <g>
          <path d="M 116 98 Q 130 120 144 98" fill="none" stroke="#c99e52" strokeWidth="1.8" />
          <polygon
            points="130,112 136,120 130,128 124,120"
            fill={charmColor}
            stroke="#fef08a"
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* ================================================================= */}
      {/* EQUIPPED HELM OVERLAY                                             */}
      {/* ================================================================= */}
      {helm?.visualStyle === 'kettle_helm' && (
        <g>
          <path d="M 105 64 Q 130 32 155 64 Z" fill="#52525b" stroke="#c99e52" strokeWidth="1.8" />
          <ellipse cx="130" cy="64" rx="33" ry="6" fill="#3f3f46" stroke="#c99e52" strokeWidth="1.5" />
        </g>
      )}

      {helm?.visualStyle === 'legion_helm' && (
        <g>
          <polygon points="130,18 104,70 156,70" fill="#18181b" stroke="#c99e52" strokeWidth="1.8" />
          <path d="M 108 70 L 152 70 L 146 90 L 114 90 Z" fill="#27272a" stroke="#71717a" strokeWidth="1.4" />
          <line x1="120" y1="68" x2="127" y2="68" stroke="#e26d28" strokeWidth="2.5" />
          <line x1="133" y1="68" x2="140" y2="68" stroke="#e26d28" strokeWidth="2.5" />
        </g>
      )}

      {helm?.visualStyle === 'cinder_crown' && (
        <g>
          <path
            d="M 108 66 L 105 42 L 116 53 L 130 34 L 144 53 L 155 42 L 152 66 Z"
            fill="#1c1917"
            stroke="#e26d28"
            strokeWidth="2"
          />
          <circle cx="130" cy="54" r="4.5" fill="#fb923c" />
        </g>
      )}

      {/* ================================================================= */}
      {/* EQUIPPED WEAPON (LEFT SIDE OF VIEW / RIGHT HAND)                  */}
      {/* ================================================================= */}
      {weapon?.visualStyle === 'club' && (
        <g>
          <path d="M 70 182 L 46 105 L 59 101 L 76 180 Z" fill="#6b4423" stroke="#a16207" strokeWidth="1.5" />
        </g>
      )}

      {weapon?.visualStyle === 'halberd' && (
        <g>
          <line x1="72" y1="242" x2="54" y2="44" stroke="#78350f" strokeWidth="3.8" />
          <path d="M 54 46 L 32 62 L 56 84 Z" fill="#71717a" stroke="#e26d28" strokeWidth="1.8" />
          <circle cx="44" cy="64" r="4" fill="#fb923c" />
        </g>
      )}

      {weapon?.visualStyle === 'greatmace' && (
        <g>
          <line x1="72" y1="196" x2="48" y2="60" stroke="#475569" strokeWidth="4.2" />
          <rect
            x="34"
            y="44"
            width="28"
            height="34"
            rx="4"
            transform="rotate(-12 48 61)"
            fill="#1e293b"
            stroke="#38bdf8"
            strokeWidth="2"
          />
        </g>
      )}

      {weapon?.visualStyle === 'abyss_sword' && (
        <g>
          <polygon points="71,176 34,54 44,50 78,172" fill="#3f3f46" stroke="#34d399" strokeWidth="1.8" />
          <line x1="60" y1="176" x2="84" y2="168" stroke="#c99e52" strokeWidth="3.2" />
        </g>
      )}

      {weapon?.visualStyle === 'coiled_sword' && (
        <g>
          <path
            d="M 72 178 Q 56 140 65 112 Q 48 84 56 38"
            fill="none"
            stroke="#e26d28"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <line x1="58" y1="176" x2="84" y2="170" stroke="#c99e52" strokeWidth="3.5" />
          <circle cx="56" cy="38" r="6" fill="#fef08a" />
        </g>
      )}

      {/* ================================================================= */}
      {/* EQUIPPED SHIELD (RIGHT SIDE OF VIEW / LEFT HAND)                  */}
      {/* ================================================================= */}
      {shield?.visualStyle === 'plank_shield' && (
        <g>
          <circle cx="192" cy="166" r="22" fill="#5c3a21" stroke="#a16207" strokeWidth="2.2" />
          <line x1="172" y1="166" x2="212" y2="166" stroke="#3b2313" strokeWidth="2" />
          <circle cx="192" cy="166" r="5" fill="#71717a" />
        </g>
      )}

      {shield?.visualStyle === 'kite_shield' && (
        <g>
          <path
            d="M 172 134 L 214 134 L 208 180 L 193 206 L 178 180 Z"
            fill="#1e293b"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          <circle cx="193" cy="160" r="6" fill="none" stroke="#c99e52" strokeWidth="1.6" />
        </g>
      )}

      {shield?.visualStyle === 'dragon_shield' && (
        <g>
          <path
            d="M 168 124 L 218 124 L 213 190 L 193 218 L 173 190 Z"
            fill="#291512"
            stroke="#e26d28"
            strokeWidth="2.4"
          />
          <polygon points="193,142 205,166 193,190 181,166" fill="#e26d28" opacity="0.75" />
        </g>
      )}
    </svg>
  );
}
