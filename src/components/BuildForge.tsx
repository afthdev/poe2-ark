import { useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, Shield, Sparkles, Swords } from 'lucide-react';
import { AttributeTriBar, ClassCrest, GemSocketChain } from './PoEVisuals';
import { BUILD_GUIDES } from '../data/builds';
import { POE2_CLASSES } from '../data/classes';
import type { BuildGuide, CharacterProfile, PoeClassName } from '../types/poe2';

interface BuildForgeProps {
  character: CharacterProfile;
  onAdoptBuild: (buildId: string) => Promise<void>;
}

export function BuildForge({ character, onAdoptBuild }: BuildForgeProps) {
  const [classFilter, setClassFilter] = useState<PoeClassName | 'All'>(character.className);
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | BuildGuide['difficulty']>('All');
  const [selectedBuildId, setSelectedBuildId] = useState<string>(
    character.targetBuildId ??
      BUILD_GUIDES.find((b) => b.className === character.className)?.id ??
      BUILD_GUIDES[0].id,
  );
  const [stageIndex, setStageIndex] = useState<number>(
    character.currentAct <= 2 ? 0 : character.currentAct <= 4 ? 1 : 2,
  );
  const [saving, setSaving] = useState(false);

  const visibleBuilds = useMemo(() => {
    return BUILD_GUIDES.filter((b) => {
      if (classFilter !== 'All' && b.className !== classFilter) return false;
      if (difficultyFilter !== 'All' && b.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [classFilter, difficultyFilter]);

  const activeDetail =
    visibleBuilds.find((b) => b.id === selectedBuildId) ??
    visibleBuilds[0] ??
    BUILD_GUIDES.find((b) => b.id === selectedBuildId) ??
    BUILD_GUIDES[0];

  const activeClassMeta = POE2_CLASSES.find((c) => c.name === activeDetail.className);
  const clampedStageIdx = Math.min(stageIndex, activeDetail.skillProgression.length - 1);
  const currentStage = activeDetail.skillProgression[clampedStageIdx];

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
      {/* Visual 10-Class Crest Gallery */}
      <section className="grimoire-card">
        <div className="card-header">
          <div>
            <h1 className="card-title">
              <Swords size={20} /> Build &amp; Skill Socket Forge
            </h1>
            <p className="card-subtitle">
              Pick any of the 10 Path of Exile 2 classes to inspect linked gem sockets, Spirit auras, and gear slots.
            </p>
          </div>
          <div className="filter-row">
            <button
              type="button"
              className={`pill-btn ${classFilter === 'All' ? 'active' : ''}`}
              onClick={() => setClassFilter('All')}
            >
              All 10 Classes
            </button>
            {(['All', 'Newbie Friendly', 'Intermediate'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                className={`pill-btn ${difficultyFilter === diff ? 'active' : ''}`}
                onClick={() => setDifficultyFilter(diff)}
              >
                {diff === 'All' ? 'Any Skill' : diff}
              </button>
            ))}
          </div>
        </div>

        <div className="class-gallery-grid">
          {POE2_CLASSES.map((cls) => {
            const isMine = cls.name === character.className;
            const isSelected = classFilter === cls.name;
            return (
              <button
                key={cls.name}
                type="button"
                className={`class-tile ${isSelected ? 'active' : ''}`}
                onClick={() => {
                  setClassFilter(cls.name);
                  const found = BUILD_GUIDES.find((b) => b.className === cls.name);
                  if (found) setSelectedBuildId(found.id);
                }}
              >
                <ClassCrest className={cls.name} size={46} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--gold-bright)' }}>
                    {cls.name} {isMine ? '★' : ''}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {cls.signatureWeapons.split('&')[0]}
                  </div>
                </div>
                <AttributeTriBar className={cls.name} />
              </button>
            );
          })}
        </div>
      </section>

      {/* Matching Builds Strip (shown when viewing multiple classes) */}
      {visibleBuilds.length > 1 && (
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ClassCrest className={build.className} size={42} />
                  <div>
                    <div className="filter-row">
                      <span className="badge badge-gold">{build.ascendancy}</span>
                      <span className="badge badge-teal">{build.difficulty}</span>
                      {isAdopted && <span className="badge badge-spirit">ACTIVE</span>}
                    </div>
                    <h3 style={{ fontSize: '0.98rem', color: 'var(--gold-bright)', marginTop: 4 }}>
                      {build.title}
                    </h3>
                  </div>
                </div>
                <div className="filter-row">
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
      )}

      {/* Selected Build Visual Blueprint */}
      <section className="grimoire-card highlight">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <ClassCrest className={activeDetail.className} size={62} />
            <div>
              <div className="filter-row" style={{ marginBottom: 6 }}>
                <span className="badge badge-gold">
                  {activeDetail.className} → {activeDetail.ascendancy}
                </span>
                <span className="badge badge-teal">{activeDetail.difficulty}</span>
                <span className="badge badge-spirit">{activeDetail.budget}</span>
                <span className="badge">{activeDetail.patchTag}</span>
              </div>
              <h2 style={{ fontSize: '1.45rem', color: 'var(--gold-bright)' }}>
                {activeDetail.title}
              </h2>
              <p className="card-subtitle" style={{ maxWidth: 680 }}>
                {activeDetail.whyPlayThis}
              </p>
            </div>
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
                <Sparkles size={16} /> Adopt Build
              </>
            )}
          </button>
        </div>

        {/* Interactive Stage Switcher + Faceted Skill Gem Socket Chain */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 18 }}>
          <div className="hud-row">
            <h3 className="card-title">
              <Flame size={18} /> Linked Skill &amp; Support Gem Sockets
            </h3>
            <div className="filter-row">
              {activeDetail.skillProgression.map((st, idx) => (
                <button
                  key={st.stageLabel}
                  type="button"
                  className={`pill-btn ${clampedStageIdx === idx ? 'active' : ''}`}
                  onClick={() => setStageIndex(idx)}
                >
                  {st.stageLabel} ({st.levelRange})
                </button>
              ))}
            </div>
          </div>

          <GemSocketChain
            primarySkill={currentStage.primarySkill}
            supports={currentStage.supports}
            spiritAuras={currentStage.spiritAuras}
          />

          <div className="grid-2">
            <div className="stat-tile">
              <span className="stat-label">Boss Combo / Secondary Skills</span>
              <strong style={{ fontSize: '0.88rem', color: 'var(--gold-bright)' }}>
                {currentStage.secondarySkill}
              </strong>
            </div>
            <div className="pro-tip-box">
              <strong>Stage Tip:</strong> {currentStage.notes}
            </div>
          </div>
        </div>

        {/* Visual 4-Trial Ascendancy Path */}
        <div style={{ marginBottom: 18 }}>
          <h3 className="card-title" style={{ marginBottom: 10 }}>
            <Award size={18} /> Ascendancy Trial Order
          </h3>
          <div className="grid-4">
            {activeDetail.ascendancyOrder.map((step, i) => (
              <div key={step} className="stat-tile" style={{ borderColor: 'var(--border-gold)' }}>
                <span className="badge badge-gold" style={{ alignSelf: 'flex-start' }}>
                  Trial {i + 1} · +2 Pts
                </span>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-ivory)' }}>
                  {step.replace(/^\d+\w+\s+Trial:\s*/i, '')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Equipment Stat Slot Cards + Passive Priorities */}
        <div className="grid-2">
          <div className="stat-tile" style={{ gap: 10 }}>
            <span className="stat-label">
              <Shield size={12} style={{ marginRight: 5 }} />
              Gear Slot Stat Checklist
            </span>
            {activeDetail.gearPriorities.map((gear) => (
              <div
                key={gear.slot}
                style={{
                  background: 'rgba(20,16,29,0.75)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 8,
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 5,
                }}
              >
                <strong style={{ color: 'var(--gold-bright)', fontSize: '0.86rem' }}>{gear.slot}</strong>
                <div className="filter-row">
                  {gear.priorityStats.map((st) => (
                    <span key={st} className="badge badge-teal">
                      {st}
                    </span>
                  ))}
                </div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  {gear.newbieTip}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="stat-tile">
              <span className="stat-label">Passive Skill Tree Roadmap</span>
              <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: '0.84rem', display: 'grid', gap: 6 }}>
                {activeDetail.passivePriorities.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>

            {activeClassMeta && (
              <div className="stat-tile">
                <span className="stat-label">All {activeClassMeta.name} Ascendancies</span>
                <div className="filter-row">
                  {activeClassMeta.ascendancies.map((asc) => (
                    <span key={asc} className="badge badge-spirit">
                      {asc}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="boss-box">
              <strong>Mistakes to Avoid</strong>
              <ul style={{ margin: '2px 0 0', paddingLeft: 18, display: 'grid', gap: 4 }}>
                {activeDetail.commonPitfalls.map((pit) => (
                  <li key={pit}>{pit}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
