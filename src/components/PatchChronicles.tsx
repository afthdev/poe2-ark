import { useState } from 'react';
import { Flame, Search, Sparkles } from 'lucide-react';
import { ClassCrest, HERO_ARTWORK } from './PoEVisuals';
import { PATCH_RELEASES } from '../data/patches';
import type { CharacterProfile, PatchChange } from '../types/poe2';

interface PatchChroniclesProps {
  character: CharacterProfile;
}

export function PatchChronicles({ character }: PatchChroniclesProps) {
  const [category, setCategory] = useState<'All' | PatchChange['category']>('All');
  const [onlyMyClass, setOnlyMyClass] = useState(false);
  const [search, setSearch] = useState('');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* 1.0 Visual Showcase Hero */}
      <section
        className="visual-hero-banner"
        style={{ backgroundImage: `url('${HERO_ARTWORK}')` }}
      >
        <div className="visual-hero-overlay">
          <div className="hud-row">
            <div>
              <div className="filter-row" style={{ marginBottom: 8 }}>
                <span className="badge badge-gold">
                  <Sparkles size={12} /> Latest: v1.0.0c
                </span>
                <span className="badge badge-spirit">Full Release · Dec 2026</span>
              </div>
              <h1 style={{ fontSize: '1.75rem', color: 'var(--gold-bright)' }}>
                Patch Chronicles — Conquerors of Wraeclast
              </h1>
              <p className="card-subtitle">
                Auto-highlighted for <strong>{character.name}</strong> ({character.className}).
              </p>
            </div>
            <ClassCrest className={character.className} size={58} />
          </div>

          <div className="grid-4">
            <div className="stat-tile">
              <span className="stat-label">Full Campaign</span>
              <span className="stat-value" style={{ color: 'var(--gold-bright)' }}>6 Acts</span>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Classes / Ascendancies</span>
              <span className="stat-value" style={{ color: 'var(--teal)' }}>10 / 26</span>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Endgame Atlas Tree</span>
              <span className="stat-value" style={{ color: 'var(--spirit)' }}>75 Pts</span>
            </div>
            <div className="stat-tile">
              <span className="stat-label">New 1.0 Weapons</span>
              <span className="stat-value" style={{ fontSize: '1rem' }}>Swords &amp; Daggers</span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="filter-row" style={{ justifyContent: 'space-between' }}>
        <div className="filter-row">
          {(
            [
              'All',
              'Campaign',
              'Classes & Skills',
              'Passive Tree',
              'Ailments & Combat',
              'Endgame & Atlas',
              'QoL & Bugfixes',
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

        <div className="filter-row">
          <label className="filter-row" style={{ fontSize: '0.82rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={onlyMyClass}
              onChange={(e) => setOnlyMyClass(e.target.checked)}
            />
            {character.className} Only
          </label>
          <div style={{ position: 'relative', minWidth: 200 }}>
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
              placeholder="Search Shadow, Bleed..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Release Timeline Cards */}
      <div style={{ display: 'grid', gap: 16 }}>
        {PATCH_RELEASES.map((patch) => {
          const matchingChanges = patch.changes.filter((chg) => {
            if (category !== 'All' && chg.category !== category) return false;
            if (
              onlyMyClass &&
              chg.affectedClasses &&
              !chg.affectedClasses.includes(character.className)
            ) {
              return false;
            }
            if (search.trim()) {
              const q = search.trim().toLowerCase();
              const hay = `${patch.version} ${patch.title} ${chg.headline} ${chg.detail}`.toLowerCase();
              if (!hay.includes(q)) return false;
            }
            return true;
          });

          if (matchingChanges.length === 0) return null;

          return (
            <section
              key={patch.version}
              className={`grimoire-card ${patch.badge !== 'Archive' ? 'highlight' : ''}`}
            >
              <div className="card-header">
                <div>
                  <div className="filter-row" style={{ marginBottom: 6 }}>
                    <span className="badge badge-gold">
                      <Flame size={12} /> v{patch.version}
                    </span>
                    <span
                      className={`badge ${
                        patch.badge === 'Latest'
                          ? 'badge-teal'
                          : patch.badge === 'Major Release'
                            ? 'badge-spirit'
                            : ''
                      }`}
                    >
                      {patch.badge}
                    </span>
                    <span className="badge">{patch.releaseDate}</span>
                  </div>
                  <h2 style={{ fontSize: '1.25rem', color: 'var(--gold-bright)' }}>{patch.title}</h2>
                </div>
              </div>

              <div className="grid-2">
                {matchingChanges.map((chg) => {
                  const impactsChar = chg.affectedClasses?.includes(character.className);
                  const borderColor =
                    chg.impactLevel === 'Major'
                      ? '#b084f7'
                      : chg.impactLevel === 'Buff'
                        ? '#4ec4b8'
                        : chg.impactLevel === 'Rework'
                          ? '#eea347'
                          : '#dfb863';

                  return (
                    <div
                      key={chg.headline}
                      className="stat-tile"
                      style={{
                        borderLeft: `3px solid ${borderColor}`,
                        borderColor: impactsChar ? 'var(--border-gold)' : undefined,
                      }}
                    >
                      <div className="filter-row">
                        <span
                          className={`badge ${
                            chg.impactLevel === 'Major'
                              ? 'badge-spirit'
                              : chg.impactLevel === 'Buff'
                                ? 'badge-teal'
                                : chg.impactLevel === 'Rework'
                                  ? 'badge-amber'
                                  : 'badge-gold'
                          }`}
                        >
                          {chg.impactLevel}
                        </span>
                        <span className="badge">{chg.category}</span>
                        {impactsChar && (
                          <span className="badge badge-gold">Your {character.className}</span>
                        )}
                      </div>
                      <strong style={{ fontSize: '0.92rem' }}>{chg.headline}</strong>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-parchment)' }}>
                        {chg.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
