import { useMemo, useState } from 'react';
import { CheckCircle2, Flame, Shield, Sparkles, Swords } from 'lucide-react';
import { BUILD_GUIDES } from '../data/builds';
import { POE2_CLASSES } from '../data/classes';
import type { BuildGuide, CharacterProfile, PoeClassName } from '../types/poe2';

interface BuildForgeProps {
  character: CharacterProfile;
  onAdoptBuild: (buildId: string) => Promise<void>;
}

export function BuildForge({ character, onAdoptBuild }: BuildForgeProps) {
  const [classFilter, setClassFilter] = useState<PoeClassName | 'MyClass' | 'All'>('MyClass');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | BuildGuide['difficulty']>('All');
  const [selectedBuildId, setSelectedBuildId] = useState<string>(
    character.targetBuildId ??
      BUILD_GUIDES.find((b) => b.className === character.className)?.id ??
      BUILD_GUIDES[0].id,
  );
  const [saving, setSaving] = useState(false);

  const visibleBuilds = useMemo(() => {
    return BUILD_GUIDES.filter((b) => {
      if (classFilter === 'MyClass' && b.className !== character.className) return false;
      if (classFilter !== 'MyClass' && classFilter !== 'All' && b.className !== classFilter) {
        return false;
      }
      if (difficultyFilter !== 'All' && b.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [classFilter, difficultyFilter, character.className]);

  const activeDetail =
    visibleBuilds.find((b) => b.id === selectedBuildId) ??
    BUILD_GUIDES.find((b) => b.id === selectedBuildId) ??
    visibleBuilds[0] ??
    BUILD_GUIDES[0];

  const activeClassMeta = POE2_CLASSES.find((c) => c.name === activeDetail.className);

  async function handleAdopt(buildId: string) {
    setSaving(true);
    try {
      await onAdoptBuild(buildId);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <section className="grimoire-card">
        <div className="card-header">
          <div>
            <h1 className="card-title">
              <Swords size={20} /> Build &amp; Skill Forge (All 10 Classes · Patch 1.0)
            </h1>
            <p className="card-subtitle">
              Zero-to-Hero leveling gems, Spirit Auras, Ascendancy order, and ground-loot gear rules.
              Currently showing options for <strong>{character.name}</strong> ({character.className}).
            </p>
          </div>
          <div className="filter-row">
            {(['All', 'Newbie Friendly', 'Intermediate', 'Advanced'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                className={`pill-btn ${difficultyFilter === diff ? 'active' : ''}`}
                onClick={() => setDifficultyFilter(diff)}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-row">
          <button
            type="button"
            className={`pill-btn ${classFilter === 'MyClass' ? 'active' : ''}`}
            onClick={() => setClassFilter('MyClass')}
          >
            ★ My Class ({character.className})
          </button>
          <button
            type="button"
            className={`pill-btn ${classFilter === 'All' ? 'active' : ''}`}
            onClick={() => setClassFilter('All')}
          >
            All 10 Classes
          </button>
          {POE2_CLASSES.map((cls) => (
            <button
              key={cls.name}
              type="button"
              className={`pill-btn ${classFilter === cls.name ? 'active' : ''}`}
              onClick={() => setClassFilter(cls.name)}
            >
              {cls.name}
            </button>
          ))}
        </div>
      </section>

      {/* Build Cards Selector */}
      <div className="grid-3">
        {visibleBuilds.map((build) => {
          const isAdopted = character.targetBuildId === build.id;
          const isSelected = activeDetail.id === build.id;
          return (
            <article
              key={build.id}
              className={`grimoire-card ${isSelected ? 'highlight' : ''}`}
              style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 10 }}
              onClick={() => setSelectedBuildId(build.id)}
            >
              <div className="filter-row">
                <span className="badge badge-gold">
                  {build.className} · {build.ascendancy}
                </span>
                <span className="badge badge-teal">{build.difficulty}</span>
                {isAdopted && (
                  <span className="badge badge-spirit">
                    <CheckCircle2 size={12} /> Active Target
                  </span>
                )}
              </div>
              <h3 style={{ fontSize: '1.05rem', color: 'var(--gold-bright)' }}>{build.title}</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-parchment)' }}>{build.summary}</p>
              <div className="filter-row" style={{ marginTop: 'auto' }}>
                {build.playstyleTags.slice(0, 3).map((tag) => (
                  <span key={tag} className="badge">
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {/* Detailed Build Blueprint */}
      <section className="grimoire-card highlight">
        <div className="card-header">
          <div>
            <div className="filter-row" style={{ marginBottom: 8 }}>
              <span className="badge badge-gold">
                {activeDetail.className} → {activeDetail.ascendancy}
              </span>
              <span className="badge badge-teal">{activeDetail.difficulty}</span>
              <span className="badge badge-spirit">{activeDetail.budget}</span>
              <span className="badge">{activeDetail.patchTag}</span>
            </div>
            <h2 style={{ fontSize: '1.45rem', color: 'var(--gold-bright)' }}>{activeDetail.title}</h2>
            <p className="card-subtitle" style={{ marginTop: 6 }}>
              {activeDetail.whyPlayThis}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-gold"
            disabled={saving || character.targetBuildId === activeDetail.id}
            onClick={() => handleAdopt(activeDetail.id)}
          >
            {character.targetBuildId === activeDetail.id ? (
              <>
                <CheckCircle2 size={16} /> Adopted for {character.name}
              </>
            ) : saving ? (
              'Saving...'
            ) : (
              <>
                <Sparkles size={16} /> Adopt as {character.name}’s Target Build
              </>
            )}
          </button>
        </div>

        {activeClassMeta && (
          <div className="stat-tile" style={{ marginBottom: 16 }}>
            <span className="stat-label">
              Class Identity · {activeClassMeta.attributes} · {activeClassMeta.signatureWeapons}
            </span>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-parchment)' }}>
              {activeClassMeta.identity} Available Ascendancies:{' '}
              <strong>{activeClassMeta.ascendancies.join(', ')}</strong>.
            </p>
          </div>
        )}

        {/* Act-by-Act Skill & Support Gem Roadmap */}
        <h3 className="card-title" style={{ marginBottom: 10 }}>
          <Flame size={18} /> Act-by-Act Skill &amp; Support Gem Progression
        </h3>
        <div className="grid-3" style={{ marginBottom: 18 }}>
          {activeDetail.skillProgression.map((stage) => (
            <div key={stage.stageLabel} className="stat-tile" style={{ gap: 8 }}>
              <div className="filter-row" style={{ justifyContent: 'space-between' }}>
                <strong style={{ color: 'var(--gold-bright)', fontSize: '0.9rem' }}>
                  {stage.stageLabel}
                </strong>
                <span className="badge">{stage.levelRange}</span>
              </div>
              <div style={{ fontSize: '0.85rem' }}>
                <span className="stat-label">Primary Skill</span>
                <div style={{ fontWeight: 700, color: 'var(--text-ivory)' }}>{stage.primarySkill}</div>
              </div>
              <div>
                <span className="stat-label">Support Gems</span>
                <div className="filter-row" style={{ marginTop: 4 }}>
                  {stage.supports.map((sup) => (
                    <span key={sup} className="badge badge-gold">
                      {sup}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-parchment)' }}>
                <strong>Boss / Utility:</strong> {stage.secondarySkill}
              </div>
              <div style={{ fontSize: '0.81rem', color: '#cfb4ff' }}>
                <strong>Spirit Auras:</strong> {stage.spiritAuras.join(', ')}
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 'auto' }}>
                {stage.notes}
              </p>
            </div>
          ))}
        </div>

        {/* Ascendancy Order + Passive Priorities */}
        <div className="grid-2" style={{ marginBottom: 18 }}>
          <div className="stat-tile">
            <span className="stat-label">Ascendancy Trial Unlock Order</span>
            <ol style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.85rem', display: 'grid', gap: 6 }}>
              {activeDetail.ascendancyOrder.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="stat-tile">
            <span className="stat-label">Passive Skill Tree Priorities</span>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.85rem', display: 'grid', gap: 6 }}>
              {activeDetail.passivePriorities.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Gear Priorities + Common Pitfalls */}
        <div className="grid-2">
          <div className="stat-tile">
            <span className="stat-label">
              <Shield size={12} style={{ marginRight: 5 }} />
              Gear Stat Checklist (What to Pick Up)
            </span>
            <div style={{ display: 'grid', gap: 10, marginTop: 6 }}>
              {activeDetail.gearPriorities.map((gear) => (
                <div key={gear.slot} style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: 8 }}>
                  <strong style={{ color: 'var(--gold-bright)', fontSize: '0.86rem' }}>{gear.slot}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-ivory)' }}>
                    {gear.priorityStats.join(' · ')}
                  </div>
                  <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                    Tip: {gear.newbieTip}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="boss-box">
            <strong>Common Beginner Mistakes to Avoid on This Build</strong>
            <ul style={{ margin: '4px 0 0', paddingLeft: 18, display: 'grid', gap: 6 }}>
              {activeDetail.commonPitfalls.map((pit) => (
                <li key={pit}>{pit}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
