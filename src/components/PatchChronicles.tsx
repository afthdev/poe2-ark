import { useState } from 'react';
import { Flame, Search, Sparkles } from 'lucide-react';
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
      <section className="grimoire-card">
        <div className="card-header">
          <div>
            <h1 className="card-title">
              <Flame size={20} /> Patch Chronicles &amp; Meta Updates
            </h1>
            <p className="card-subtitle">
              Track every major Path of Exile 2 update from Early Access to{' '}
              <strong>1.0 Conquerors of Wraeclast</strong> and see what directly impacts{' '}
              <strong>
                {character.name} ({character.className})
              </strong>
              .
            </p>
          </div>
          <label className="filter-row" style={{ fontSize: '0.84rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={onlyMyClass}
              onChange={(e) => setOnlyMyClass(e.target.checked)}
            />
            Only highlight changes affecting {character.className}
          </label>
        </div>

        <div className="filter-row" style={{ justifyContent: 'space-between' }}>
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
              placeholder="Search Shadow, Bleed, Act 5..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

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
                      <Sparkles size={12} /> Version {patch.version}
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
                  <p className="card-subtitle">{patch.tldr}</p>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 10 }}>
                {matchingChanges.map((chg) => {
                  const impactsChar = chg.affectedClasses?.includes(character.className);
                  return (
                    <div
                      key={chg.headline}
                      className="stat-tile"
                      style={{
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
                          <span className="badge badge-gold">
                            Affects Your {character.className}
                          </span>
                        )}
                      </div>
                      <strong style={{ fontSize: '0.94rem' }}>{chg.headline}</strong>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-parchment)' }}>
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
