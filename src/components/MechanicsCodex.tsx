import { useState } from 'react';
import { BookOpen, Calculator, CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import { MECHANICS_CODEX } from '../data/mechanics';
import type { MechanicTopic } from '../types/poe2';

type DepthMode = 'newbie' | 'pro' | 'both';

export function MechanicsCodex() {
  const [depth, setDepth] = useState<DepthMode>('newbie');
  const [category, setCategory] = useState<'All' | MechanicTopic['category']>('All');
  const [search, setSearch] = useState('');

  // Interactive Resistance Impact Calculator
  const [incomingHit, setIncomingHit] = useState(2000);
  const [resistancePct, setResistancePct] = useState(25);

  const damageTaken = Math.round(incomingHit * (1 - resistancePct / 100));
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
      <section className="grimoire-card">
        <div className="card-header">
          <div>
            <h1 className="card-title">
              <BookOpen size={20} /> Wraeclast Mechanics Codex (Newbie → Pro)
            </h1>
            <p className="card-subtitle">
              Path of Exile 2 is deep—not impossible. Toggle between plain-English beginner guides and
              deep mathematical formulas for every core system.
            </p>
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

        <div className="filter-row" style={{ justifyContent: 'space-between' }}>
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

          <div style={{ position: 'relative', minWidth: 220 }}>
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
              placeholder="Search Spirit, Poison, Atlas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Interactive Resistance Impact Visualizer */}
      <section className="grimoire-card highlight">
        <div className="card-header" style={{ marginBottom: 10 }}>
          <div>
            <h2 className="card-title">
              <Calculator size={19} /> Interactive Resistance Survival Simulator
            </h2>
            <p className="card-subtitle">
              Slide your Elemental Resistance to see why capping 75% Resistance is the #1 rule in PoE 2.
            </p>
          </div>
          <span className={`badge ${resistancePct >= 75 ? 'badge-teal' : resistancePct >= 50 ? 'badge-amber' : 'badge-crimson'}`}>
            {resistancePct >= 75
              ? 'Capped (Optimal)'
              : `Taking ${multiplierVsCap}x more damage than 75% cap!`}
          </span>
        </div>

        <div className="grid-3">
          <label className="field-label">
            Boss Raw Elemental Hit: <strong style={{ fontFamily: 'var(--font-mono)' }}>{incomingHit}</strong>
            <input
              type="range"
              min={400}
              max={6000}
              step={200}
              value={incomingHit}
              onChange={(e) => setIncomingHit(Number(e.target.value))}
            />
          </label>

          <label className="field-label">
            Your Resistance: <strong style={{ fontFamily: 'var(--font-mono)' }}>{resistancePct}%</strong>
            <input
              type="range"
              min={-30}
              max={90}
              step={5}
              value={resistancePct}
              onChange={(e) => setResistancePct(Number(e.target.value))}
            />
          </label>

          <div className="stat-tile">
            <span className="stat-label">Actual Damage You Take</span>
            <span
              className="stat-value"
              style={{ color: resistancePct >= 75 ? 'var(--teal)' : 'var(--crimson)' }}
            >
              {damageTaken} HP
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              At 75% Cap: {damageAtCap} HP
            </span>
          </div>
        </div>
      </section>

      {/* Codex Entries */}
      <div style={{ display: 'grid', gap: 16 }}>
        {filtered.map((topic) => (
          <article key={topic.id} className="grimoire-card">
            <div className="card-header">
              <div>
                <div className="filter-row" style={{ marginBottom: 6 }}>
                  <span className="badge badge-gold">{topic.category}</span>
                  <span className="badge badge-teal">{topic.difficulty}</span>
                </div>
                <h2 style={{ fontSize: '1.22rem', color: 'var(--gold-bright)' }}>{topic.title}</h2>
                <p className="card-subtitle">{topic.shortSummary}</p>
              </div>
            </div>

            <div className={depth === 'both' ? 'grid-2' : ''} style={{ display: 'grid', gap: 14, marginBottom: 14 }}>
              {(depth === 'newbie' || depth === 'both') && (
                <div className="stat-tile">
                  <span className="stat-label">Newbie-Friendly Explanation</span>
                  <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.87rem', display: 'grid', gap: 7 }}>
                    {topic.newbieExplanation.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}

              {(depth === 'pro' || depth === 'both') && (
                <div className="stat-tile" style={{ borderColor: 'rgba(169, 125, 245, 0.35)' }}>
                  <span className="stat-label" style={{ color: '#cfb4ff' }}>
                    Deep Math &amp; Veteran Mechanics
                  </span>
                  <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.87rem', display: 'grid', gap: 7 }}>
                    {topic.proMechanics.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="grid-2">
              <div className="stat-tile">
                <span className="stat-label" style={{ color: 'var(--teal)' }}>
                  <CheckCircle2 size={12} style={{ marginRight: 5 }} />
                  Quick Action Checklist
                </span>
                <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: '0.84rem', display: 'grid', gap: 4 }}>
                  {topic.actionChecklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="boss-box">
                <div className="filter-row">
                  <ShieldAlert size={15} color="#ff9c9c" />
                  <strong>#1 Trap to Avoid</strong>
                </div>
                <p>{topic.commonMistake}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
