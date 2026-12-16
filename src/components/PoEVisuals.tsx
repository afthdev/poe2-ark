import type { PoeClassName } from '../types/poe2';

export const HERO_ARTWORK = '/art/hero-wraeclast.jpg';

export const ACT_ARTWORK: Record<number, string> = {
  1: '/art/act-1.svg',
  2: '/art/act-2.jpg',
  3: '/art/act-3.svg',
  4: '/art/act-4.svg',
  5: '/art/act-5.jpg',
  6: '/art/act-6.svg',
  7: '/art/act-7.svg',
};

export interface ClassVisualTheme {
  accent: string;
  glow: string;
  str: number;
  dex: number;
  int: number;
  glyph: string;
}

export const CLASS_VISUALS: Record<PoeClassName, ClassVisualTheme> = {
  Ranger: { accent: '#4cd97b', glow: 'rgba(76, 217, 123, 0.28)', str: 20, dex: 95, int: 25, glyph: '➶' },
  Mercenary: { accent: '#e59a42', glow: 'rgba(229, 154, 66, 0.28)', str: 65, dex: 70, int: 15, glyph: '⌖' },
  Warrior: { accent: '#e05252', glow: 'rgba(224, 82, 82, 0.30)', str: 95, dex: 25, int: 15, glyph: '⚒' },
  Monk: { accent: '#4fd1c5', glow: 'rgba(79, 209, 197, 0.28)', str: 20, dex: 70, int: 70, glyph: '☯' },
  Witch: { accent: '#b07cf7', glow: 'rgba(176, 124, 247, 0.30)', str: 15, dex: 20, int: 95, glyph: '☽' },
  Sorceress: { accent: '#56a8f5', glow: 'rgba(86, 168, 245, 0.30)', str: 15, dex: 25, int: 95, glyph: '✦' },
  Huntress: { accent: '#7bd85a', glow: 'rgba(123, 216, 90, 0.28)', str: 30, dex: 92, int: 20, glyph: '⟰' },
  Druid: { accent: '#58b88a', glow: 'rgba(88, 184, 138, 0.28)', str: 70, dex: 20, int: 70, glyph: '❖' },
  Shadow: { accent: '#36d6a8', glow: 'rgba(54, 214, 168, 0.30)', str: 15, dex: 75, int: 75, glyph: '⚔' },
  Duelist: { accent: '#eb6b56', glow: 'rgba(235, 107, 86, 0.30)', str: 72, dex: 72, int: 15, glyph: '†' },
};

export function ClassCrest({
  className,
  size = 46,
}: {
  className: PoeClassName;
  size?: number;
}) {
  const theme = CLASS_VISUALS[className];
  return (
    <div
      className="class-crest"
      style={{
        width: size,
        height: size,
        borderColor: theme.accent,
        boxShadow: `0 0 18px ${theme.glow}, inset 0 0 14px ${theme.glow}`,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" width={size - 10} height={size - 10}>
        <polygon
          points="24,3 43,14 43,34 24,45 5,34 5,14"
          fill="rgba(12,10,18,0.85)"
          stroke={theme.accent}
          strokeWidth="1.6"
        />
        <polygon
          points="24,9 37,17 37,31 24,39 11,31 11,17"
          fill={theme.glow}
          stroke={theme.accent}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <text
          x="24"
          y="30"
          textAnchor="middle"
          fontSize="18"
          fill={theme.accent}
          fontFamily="Georgia, serif"
        >
          {theme.glyph}
        </text>
      </svg>
    </div>
  );
}

export function AttributeTriBar({ className }: { className: PoeClassName }) {
  const theme = CLASS_VISUALS[className];
  return (
    <div className="attr-tribar" title={`STR / DEX / INT profile for ${className}`}>
      <div className="attr-pill">
        <span className="attr-dot" style={{ background: '#e05252' }} />
        <div className="attr-track">
          <div className="attr-fill" style={{ width: `${theme.str}%`, background: '#e05252' }} />
        </div>
      </div>
      <div className="attr-pill">
        <span className="attr-dot" style={{ background: '#4cd97b' }} />
        <div className="attr-track">
          <div className="attr-fill" style={{ width: `${theme.dex}%`, background: '#4cd97b' }} />
        </div>
      </div>
      <div className="attr-pill">
        <span className="attr-dot" style={{ background: '#56a8f5' }} />
        <div className="attr-track">
          <div className="attr-fill" style={{ width: `${theme.int}%`, background: '#56a8f5' }} />
        </div>
      </div>
    </div>
  );
}

/**
 * Iconic Path of Exile Crimson Life + Sapphire Energy Shield Globe HUD
 */
export function LifeEsGlobe({
  life,
  energyShield,
  fillPercent = 100,
  size = 112,
  label = 'Life',
}: {
  life: number;
  energyShield: number;
  fillPercent?: number;
  size?: number;
  label?: string;
}) {
  const clamped = Math.max(4, Math.min(100, fillPercent));
  const esRatio = energyShield > 0 ? Math.min(1, energyShield / Math.max(1, life + energyShield)) : 0;
  const r = 46;
  const circumference = 2 * Math.PI * r;
  const esDash = circumference * esRatio;

  return (
    <div className="poe-globe-wrap" style={{ width: size, height: size }}>
      <svg viewBox="0 0 112 112" width={size} height={size}>
        <defs>
          <radialGradient id="lifeLiquid" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#ff6b6b" />
            <stop offset="45%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#450a0a" />
          </radialGradient>
          <clipPath id={`globeClip-${size}-${life}`}>
            <circle cx="56" cy="56" r="42" />
          </clipPath>
        </defs>

        {/* Outer metallic gold bezel */}
        <circle cx="56" cy="56" r="52" fill="#0d0a12" stroke="#dfb863" strokeWidth="2.5" strokeOpacity="0.7" />
        <circle cx="56" cy="56" r="44" fill="#1a0d12" stroke="#6f5324" strokeWidth="1.2" />

        {/* Crimson Life fill */}
        <g clipPath={`url(#globeClip-${size}-${life})`}>
          <rect
            x="12"
            y={14 + (84 * (100 - clamped)) / 100}
            width="88"
            height={88}
            fill="url(#lifeLiquid)"
          />
          {/* Specular glass reflection */}
          <ellipse cx="42" cy="36" rx="16" ry="9" fill="rgba(255,255,255,0.22)" transform="rotate(-24 42 36)" />
        </g>

        {/* Optional Sapphire Energy Shield Outer Arc */}
        {esRatio > 0 && (
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke="#5cc8ff"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray={`${esDash} ${circumference}`}
            transform="rotate(-90 56 56)"
            style={{ filter: 'drop-shadow(0 0 6px rgba(92,200,255,0.75))' }}
          />
        )}
      </svg>

      <div className="poe-globe-text">
        <span className="poe-globe-num">{life.toLocaleString()}</span>
        <span className="poe-globe-sub">
          {energyShield > 0 ? `+${energyShield} ES` : label}
        </span>
      </div>
    </div>
  );
}

/**
 * Iconic Violet Spirit & Campaign Mastery Radial Orb
 */
export function SpiritOrbGauge({
  spirit,
  maxSpirit = 100,
  size = 112,
}: {
  spirit: number;
  maxSpirit?: number;
  size?: number;
}) {
  const pct = Math.max(0, Math.min(100, (spirit / Math.max(1, maxSpirit)) * 100));
  const r = 46;
  const circumference = 2 * Math.PI * r;
  const dash = (circumference * pct) / 100;

  return (
    <div className="poe-globe-wrap" style={{ width: size, height: size }}>
      <svg viewBox="0 0 112 112" width={size} height={size}>
        <defs>
          <radialGradient id="spiritLiquid" cx="40%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#d8b4fe" />
            <stop offset="48%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#26104a" />
          </radialGradient>
        </defs>
        <circle cx="56" cy="56" r="52" fill="#0d0a12" stroke="#a97df5" strokeWidth="2.2" strokeOpacity="0.65" />
        <circle cx="56" cy="56" r="42" fill="url(#spiritLiquid)" fillOpacity="0.82" />
        <ellipse cx="42" cy="36" rx="15" ry="8" fill="rgba(255,255,255,0.20)" transform="rotate(-24 42 36)" />
        <circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke="rgba(169,125,245,0.18)"
          strokeWidth="4.5"
        />
        <circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke="#dfb863"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          transform="rotate(-90 56 56)"
          style={{ filter: 'drop-shadow(0 0 6px rgba(223,184,99,0.65))' }}
        />
      </svg>
      <div className="poe-globe-text">
        <span className="poe-globe-num">{spirit}</span>
        <span className="poe-globe-sub">SPIRIT</span>
      </div>
    </div>
  );
}

/**
 * Circular Radial Progress Gauge for Mastery / Acts
 */
export function CircularProgressRing({
  percent,
  label,
  sublabel,
  color = '#dfb863',
  size = 92,
}: {
  percent: number;
  label: string;
  sublabel: string;
  color?: string;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 38;
  const circ = 2 * Math.PI * r;
  const dash = (circ * clamped) / 100;
  return (
    <div className="poe-globe-wrap" style={{ width: size, height: size }}>
      <svg viewBox="0 0 92 92" width={size} height={size}>
        <circle cx="46" cy="46" r={r} fill="rgba(9,8,12,0.85)" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        <circle
          cx="46"
          cy="46"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          transform="rotate(-90 46 46)"
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <div className="poe-globe-text">
        <span className="poe-globe-num" style={{ fontSize: '1.05rem' }}>{label}</span>
        <span className="poe-globe-sub">{sublabel}</span>
      </div>
    </div>
  );
}

/**
 * Elemental Resistance Shield Medallions (Fire / Cold / Lightning / Chaos)
 */
export function ElementalResMatrix({
  fire,
  cold,
  lightning,
  chaos,
  target,
}: {
  fire: number;
  cold: number;
  lightning: number;
  chaos: number;
  target: number;
}) {
  const items = [
    { name: 'Fire', value: fire, target, color: '#ef5350', bg: 'rgba(239,83,80,0.16)', symbol: '🔥' },
    { name: 'Cold', value: cold, target, color: '#4fc3f7', bg: 'rgba(79,195,247,0.16)', symbol: '❄' },
    { name: 'Lightning', value: lightning, target, color: '#ffd54f', bg: 'rgba(255,213,79,0.16)', symbol: '⚡' },
    { name: 'Chaos', value: chaos, target: 20, color: '#b388ff', bg: 'rgba(179,136,255,0.16)', symbol: '✦' },
  ];

  return (
    <div className="res-medallion-grid">
      {items.map((el) => {
        const isCapped = el.value >= el.target;
        const isDanger = el.name !== 'Chaos' && el.value < el.target - 15;
        const pct = Math.max(0, Math.min(100, (Math.max(0, el.value) / 75) * 100));
        const r = 24;
        const circ = 2 * Math.PI * r;
        const dash = (circ * pct) / 100;

        return (
          <div
            key={el.name}
            className={`res-medallion ${isDanger ? 'danger-pulse' : isCapped ? 'capped' : ''}`}
            style={{ borderColor: isDanger ? '#ef5350' : isCapped ? el.color : 'rgba(255,255,255,0.1)' }}
          >
            <div className="poe-globe-wrap" style={{ width: 62, height: 62 }}>
              <svg viewBox="0 0 62 62" width={62} height={62}>
                <circle cx="31" cy="31" r={r} fill={el.bg} stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                <circle
                  cx="31"
                  cy="31"
                  r={r}
                  fill="none"
                  stroke={el.color}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${circ}`}
                  transform="rotate(-90 31 31)"
                />
              </svg>
              <div className="poe-globe-text">
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '0.88rem', color: isDanger ? '#ff9c9c' : '#fff' }}>
                  {el.value}%
                </span>
              </div>
            </div>
            <div className="res-medallion-label" style={{ color: el.color }}>
              {el.name}
            </div>
            <div className="res-medallion-status">
              {isCapped ? 'READY' : isDanger ? `NEED +${el.target - el.value}%` : `AIM ${el.target}%`}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Faceted PoE 2 Skill Gem + Linked Support Gem Socket Chain Visualizer
 */
function inferGemColor(gemName: string): { hex: string; border: string; tag: string } {
  const n = gemName.toLowerCase();
  if (
    n.includes('brutality') ||
    n.includes('heft') ||
    n.includes('fire') ||
    n.includes('fist') ||
    n.includes('heavy') ||
    n.includes('impact') ||
    n.includes('blood') ||
    n.includes('deep') ||
    n.includes('aftershock') ||
    n.includes('ignite') ||
    n.includes('slam') ||
    n.includes('ash') ||
    n.includes('rage') ||
    n.includes('close')
  ) {
    return { hex: '#e05252', border: 'rgba(224,82,82,0.65)', tag: 'STR' };
  }
  if (
    n.includes('arcane') ||
    n.includes('lightning') ||
    n.includes('cold') ||
    n.includes('spark') ||
    n.includes('innervate') ||
    n.includes('controlled') ||
    n.includes('inspiration') ||
    n.includes('minion') ||
    n.includes('chaos') ||
    n.includes('volt') ||
    n.includes('archmage') ||
    n.includes('ice') ||
    n.includes('grim')
  ) {
    return { hex: '#56a8f5', border: 'rgba(86,168,245,0.65)', tag: 'INT' };
  }
  return { hex: '#4cd97b', border: 'rgba(76,217,123,0.65)', tag: 'DEX' };
}

export function GemSocketChain({
  primarySkill,
  supports,
  spiritAuras,
}: {
  primarySkill: string;
  supports: string[];
  spiritAuras: string[];
}) {
  const mainColor = inferGemColor(primarySkill);

  return (
    <div className="gem-chain-panel">
      <div className="gem-sockets-row">
        {/* Primary Skill Gem (Larger Cut Octagon) */}
        <div className="gem-node main">
          <div
            className="gem-facet main"
            style={{
              borderColor: mainColor.hex,
              boxShadow: `0 0 18px ${mainColor.border}`,
              background: `radial-gradient(circle at 35% 30%, ${mainColor.hex}, #14101c 85%)`,
            }}
          >
            <span className="gem-tag">{mainColor.tag}</span>
          </div>
          <span className="gem-name main">{primarySkill}</span>
        </div>

        {/* Linked Support Gem Sockets */}
        {supports.map((sup) => {
          const c = inferGemColor(sup);
          return (
            <div key={sup} className="gem-link-group">
              <div className="gem-energy-bridge" />
              <div className="gem-node">
                <div
                  className="gem-facet"
                  style={{
                    borderColor: c.hex,
                    boxShadow: `0 0 12px ${c.border}`,
                    background: `radial-gradient(circle at 35% 30%, ${c.hex}, #15111e 85%)`,
                  }}
                >
                  <span className="gem-tag">{c.tag}</span>
                </div>
                <span className="gem-name">{sup}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Spirit Aura Reservation Crystals */}
      {spiritAuras.length > 0 && (
        <div className="spirit-crystals-bar">
          <span className="spirit-bar-label">SPIRIT AURAS</span>
          <div className="spirit-crystals-list">
            {spiritAuras.map((aura) => (
              <span key={aura} className="spirit-crystal-pill">
                <span className="spirit-diamond" />
                {aura}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Custom SVG Crafting Currency Orb Icons
 */
export function CurrencyOrbIcon({
  orb,
  size = 44,
}: {
  orb: 'transmute' | 'augment' | 'regal' | 'exalted' | 'chaos' | 'divine' | 'artificer';
  size?: number;
}) {
  const palette: Record<typeof orb, { c1: string; c2: string; rim: string; mark: string }> = {
    transmute: { c1: '#60a5fa', c2: '#1e3a8a', rim: '#93c5fd', mark: 'T' },
    augment: { c1: '#38bdf8', c2: '#0c4a6e', rim: '#7dd3fc', mark: '+' },
    regal: { c1: '#fbbf24', c2: '#78350f', rim: '#fde68a', mark: '♛' },
    exalted: { c1: '#f59e0b', c2: '#5c2d0c', rim: '#fcd34d', mark: '✦' },
    chaos: { c1: '#c084fc', c2: '#3b0764', rim: '#e9d5ff', mark: '☣' },
    divine: { c1: '#fef08a', c2: '#a16207', rim: '#ffffff', mark: '☀' },
    artificer: { c1: '#94a3b8', c2: '#1e293b', rim: '#cbd5e1', mark: '◎' },
  };
  const p = palette[orb];
  const gradId = `orbGrad-${orb}`;

  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor={p.c1} />
          <stop offset="100%" stopColor={p.c2} />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="21" fill={`url(#${gradId})`} stroke={p.rim} strokeWidth="2" />
      <circle cx="24" cy="24" r="16" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" strokeDasharray="3 3" />
      <ellipse cx="17" cy="15" rx="6" ry="3.2" fill="rgba(255,255,255,0.32)" transform="rotate(-25 17 15)" />
      <text x="24" y="29" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">
        {p.mark}
      </text>
    </svg>
  );
}
