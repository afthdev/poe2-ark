import { useState } from 'react';
import { BookOpen, Calculator, CheckCircle2, ChevronDown, Flame, Search, ShieldAlert } from 'lucide-react';
import { CurrencyOrbIcon, LifeEsGlobe } from './PoEVisuals';
import { MECHANICS_CODEX } from '../data/mechanics';
import type { MechanicTopic } from '../types/poe2';

type DepthMode = 'newbie' | 'pro' | 'both';

const CURRENCY_LADDER: Array<{
  orb: 'transmute' | 'augment' | 'regal' | 'exalted' | 'chaos' | 'divine' | 'artificer';
  name: string;
  tier: string;
  rule: string;
}> = [
  { orb: 'transmute', name: 'Transmutation', tier: 'White → Blue', rule: 'Spam on weapons & boots' },
  { orb: 'augment', name: 'Augmentation', tier: '+2nd Blue Mod', rule: 'Use freely in Acts 1–6' },
  { orb: 'regal', name: 'Regal Orb', tier: 'Blue → Yellow', rule: 'Upgrade strong 2-mod gear' },
  { orb: 'exalted', name: 'Exalted Orb', tier: '+Yellow Mod', rule: 'Craft upgrades & trade' },
  { orb: 'artificer', name: 'Artificer’s', tier: '+1 Rune Socket', rule: 'Salvage socketed drops!' },
  { orb: 'chaos', name: 'Chaos Orb', tier: 'Swap 1 Mod', rule: 'Save for endgame bases' },
  { orb: 'divine', name: 'Divine Orb', tier: 'Reroll Values', rule: 'HOARD! Endgame currency' },
];

const AILMENT_CARDS = [
  { name: 'Poison (1.0)', badge: '4s Fixed', color: '#4cd97b', rule: 'Scales from Physical + Chaos hit. Stackable with Assassin/Comorbidity.' },
  { name: 'Ignite (1.0)', badge: '5s Fixed', color: '#ff7043', rule: 'Scales from huge single Fire hits (Volcano / Flameblast).' },
  { name: 'Bleed (1.0)', badge: 'Heavy Buff', color: '#e85454', rule: 'Pure Physical DoT; Aggravated Bleed deals full moving bonus on bosses.' },
  { name: 'Shock', badge: '+20% Dmg', color: '#ffd54f', rule: 'Lightning ailment—makes bosses take 20%+ MORE damage from all hits.' },
  { name: 'Freeze', badge: 'Boss Stun', color: '#4fc3f7', rule: 'Cold buildup locks bosses completely still for free burst windows.' },
];

export function MechanicsCodex() {
  const [depth, setDepth] = useState<DepthMode>('newbie');
  const [category, setCategory] = useState<'All' | MechanicTopic['category']>('All');
  const [search, setSearch] = useState('');

  // Live Boss Hit Survival Simulator (2000 Max Life Exile)
  const maxLife = 2000;
  const [incomingHit, setIncomingHit] = useState(2000);
  const [resistancePct, setResistancePct] = useState(25);

  const damageTaken = Math.round(incomingHit * (1 - resistancePct / 100));
  const remainingLife = Math.max(0, maxLife - damageTaken);
  const fillPct = Math.round((remainingLife / maxLife) * 100);
  const damageAtCap = Math.round(incomingHit * 0.25);
  const multiplierVsCap = (damageTaken / Math.max(1, damageAtCap)).toFixed(2);

  const filtered = MECHANICS_CODEX.filter((topic) => {
    if (category !== 'All' && topic.category !== category) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${topic.title} ${topic.shortSummary} ${topic.newbieExplanation.join(' ')} ${topic.proMechanics.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Visual Live Resistance Survival Simulator with Animated Life Globe */}
      <section className="grimoire-card highlight">
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div>
            <h1 className="card-title">
              <Calculator size={20} /> Live Resistance Survival Simulator
            </h1>
            <p className="card-subtitle">
              Watch what happens to a 2,000 HP Exile when a Boss hits you at different Resistance levels.
            </p>
          </div>
          <span
            className={`badge ${
              remainingLife === 0
                ? 'badge-crimson'
                : resistancePct >= 75
                  ? 'badge-teal'
                  : 'badge-amber'
            }`}
          >
            {remainingLife === 0
              ? 'ONE-SHOTTED!'
              : resistancePct >= 75
                ? 'SURVIVED EASILY (75% CAP)'
                : `TAKING ${multiplierVsCap}x MORE DAMAGE`}
          </span>
        </div>

        <div className="hud-row">
          <div style={{ flex: 1, minWidth: 260, display: 'grid', gap: 14 }}>
            <label className="field-label">
              <span>
                Incoming Boss Elemental Hit:{' '}
                <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--gold-bright)' }}>
                  {incomingHit} DMG
                </strong>
              </span>
              <input
                type="range"
                min={600}
                max={4000}
                step={200}
                value={incomingHit}
                onChange={(e) => setIncomingHit(Number(e.target.value))}
              />
            </label>

            <label className="field-label">
              <span>
                Your Elemental Resistance:{' '}
                <strong
                  style={{
                    fontFamily: 'var(--font-mono)',
                    color: resistancePct >= 75 ? 'var(--teal)' : 'var(--crimson)',
                  }}
                >
                  {resistancePct}%
                </strong>
              </span>
              <input
                type="range"
                min={-30}
                max={90}
                step={5}
                value={resistancePct}
                onChange={(e) => setResistancePct(Number(e.target.value))}
              />
            </label>

            <div className="grid-3">
              <div className="stat-tile">
                <span className="stat-label">Damage Taken</span>
                <span
                  className="stat-value"
                  style={{ color: remainingLife === 0 ? 'var(--crimson)' : 'var(--gold-bright)' }}
                >
                  -{damageTaken}
                </span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">HP Remaining</span>
                <span
                  className="stat-value"
                  style={{ color: remainingLife > 800 ? 'var(--teal)' : 'var(--crimson)' }}
                >
                  {remainingLife}
                </span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">At 75% Cap</span>
                <span className="stat-value" style={{ color: 'var(--teal)' }}>
                  -{damageAtCap}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <LifeEsGlobe
              life={remainingLife}
              energyShield={0}
              fillPercent={fillPct}
              size={126}
              label={`/ ${maxLife} HP`}
            />
            <span className="stat-label">Live Exile Health</span>
          </div>
        </div>
      </section>

      {/* Visual Currency Orb Crafting Ladder */}
      <section className="grimoire-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Crafting Currency Orb Ladder</h2>
            <p className="card-subtitle">What to spend while leveling vs. what to hoard for Endgame.</p>
          </div>
        </div>
        <div className="currency-ladder">
          {CURRENCY_LADDER.map((item) => (
            <div key={item.orb} className="currency-orb-card">
              <CurrencyOrbIcon orb={item.orb} size={46} />
              <strong style={{ fontSize: '0.84rem', color: 'var(--gold-bright)' }}>{item.name}</strong>
              <span className="badge">{item.tier}</span>
              <span style={{ fontSize: '0.73rem', color: 'var(--text-parchment)' }}>{item.rule}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Visual 1.0 Ailment Cheat Sheet */}
      <section className="grimoire-card">
        <div className="card-header">
          <h2 className="card-title">
            <Flame size={18} /> Patch 1.0 Ailment Visual Matrix
          </h2>
          <span className="badge badge-spirit">1.0 Overhaul</span>
        </div>
        <div className="act-gallery-grid">
          {AILMENT_CARDS.map((ail) => (
            <div
              key={ail.name}
              className="stat-tile"
              style={{ borderTop: `3px solid ${ail.color}` }}
            >
              <div className="filter-row" style={{ justifyContent: 'space-between' }}>
                <strong style={{ color: ail.color, fontSize: '0.9rem' }}>{ail.name}</strong>
                <span className="badge">{ail.badge}</span>
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-parchment)' }}>{ail.rule}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Searchable Codex Cards with Newbie vs Pro Toggle */}
      <section className="grimoire-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <BookOpen size={19} /> Deep-Dive Mechanics Cards
            </h2>
          </div>
          <div className="filter-row">
            {(
              [
                ['newbie', 'Explain Like I’m New'],
                ['pro', 'Deep Math / Pro'],
                ['both', 'Side-by-Side'],
              ] as Array<[DepthMode, string]>
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                className={`pill-btn ${depth === mode ? 'active' : ''}`}
                onClick={() => setDepth(mode)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
          <div className="filter-row">
            {(
              [
                'All',
                'Core Basics',
                'Defenses',
                'Combat & Ailments',
                'Crafting & Economy',
                'Endgame',
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill-btn ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: 210 }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="search"
              className="ark-input"
              style={{ paddingLeft: 32 }}
              placeholder="Search Spirit, Atlas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="grid-2">
          {filtered.map((topic, idx) => (
            <article key={topic.id} className="stat-tile" style={{ gap: 10, padding: 15 }}>
              <div className="filter-row">
                <span className="badge badge-gold">{topic.category}</span>
                <span className="badge badge-teal">{topic.difficulty}</span>
              </div>
              <h3 style={{ fontSize: '1.08rem', color: 'var(--gold-bright)' }}>{topic.title}</h3>
              <p style={{ fontSize: '0.83rem', color: 'var(--text-parchment)' }}>{topic.shortSummary}</p>

              <details className="grimoire-drawer" open={idx < 2}>
                <summary>
                  <span>Open Guide &amp; Checklist</span>
                  <ChevronDown size={15} />
                </summary>
                <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>
                  {(depth === 'newbie' || depth === 'both') && (
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.82rem', display: 'grid', gap: 5 }}>
                      {topic.newbieExplanation.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}

                  {(depth === 'pro' || depth === 'both') && (
                    <div
                      style={{
                        background: 'rgba(176,132,247,0.08)',
                        border: '1px solid rgba(176,132,247,0.3)',
                        borderRadius: 8,
                        padding: 10,
                      }}
                    >
                      <span className="stat-label" style={{ color: '#dec7ff' }}>
                        Pro Math
                      </span>
                      <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: '0.81rem', display: 'grid', gap: 4 }}>
                        {topic.proMechanics.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div style={{ fontSize: '0.8rem', color: 'var(--teal)' }}>
                    <CheckCircle2 size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
                    {topic.actionChecklist[0]}
                  </div>

                  <div className="boss-box" style={{ padding: '8px 10px' }}>
                    <div className="filter-row">
                      <ShieldAlert size={14} color="#ff9c9c" />
                      <strong>Avoid:</strong>
                    </div>
                    <span>{topic.commonMistake}</span>
                  </div>
                </div>
              </details>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
