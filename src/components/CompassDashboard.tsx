import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Flame,
  ShieldAlert,
  Swords,
  Zap,
} from 'lucide-react';
import type { AppTab, CharacterProfile } from '../types/poe2';
import { analyzeCharacter } from '../utils/recommendations';

interface CompassDashboardProps {
  character: CharacterProfile;
  onNavigate: (tab: AppTab, opts?: { act?: number; questId?: string }) => void;
  onQuickUpdate: (patch: Partial<CharacterProfile>) => Promise<void>;
}

export function CompassDashboard({ character, onNavigate, onQuickUpdate }: CompassDashboardProps) {
  const diag = analyzeCharacter(character);
  const { bonusProgress } = diag;

  const resRows = [
    { label: 'Fire Res', value: character.stats.fireRes, color: '#e05656' },
    { label: 'Cold Res', value: character.stats.coldRes, color: '#58b4e8' },
    { label: 'Lightning Res', value: character.stats.lightningRes, color: '#e6c24f' },
    { label: 'Chaos Res', value: character.stats.chaosRes, color: '#a97df5' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Character Hero Banner */}
      <section className="grimoire-card highlight">
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div>
            <div className="filter-row" style={{ marginBottom: 8 }}>
              <span className="badge badge-gold">
                Lv {character.level} {character.className}
                {character.ascendancy !== 'None' ? ` · ${character.ascendancy}` : ' (Unascended)'}
              </span>
              <span className="badge badge-teal">{diag.currentActGuide.name}</span>
              <span className="badge">{character.league}</span>
              <span className="badge badge-spirit">Source: {character.source.toUpperCase()}</span>
            </div>
            <h1 style={{ fontSize: '1.65rem', color: 'var(--gold-bright)' }}>
              Exile’s Compass — {character.name}
            </h1>
            <p className="card-subtitle">{diag.levelMessage}</p>
          </div>

          <div className="filter-row">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                onQuickUpdate({ level: Math.min(100, character.level + 1) })
              }
            >
              +1 Level
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onNavigate('vault')}
            >
              Edit Character Stats
            </button>
          </div>
        </div>

        <div className="grid-4">
          <div className="stat-tile">
            <span className="stat-label">Campaign Mastery</span>
            <span className="stat-value">{diag.overallProgressPct}%</span>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${diag.overallProgressPct}%` }} />
            </div>
          </div>

          <div className="stat-tile">
            <span className="stat-label">Permanent Passives</span>
            <span className="stat-value">
              {bonusProgress.passivePoints.earned} / {bonusProgress.passivePoints.total}
            </span>
            <div className="progress-track">
              <div
                className="progress-fill teal"
                style={{
                  width: `${(bonusProgress.passivePoints.earned / bonusProgress.passivePoints.total) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="stat-tile">
            <span className="stat-label">Permanent Spirit</span>
            <span className="stat-value">
              {bonusProgress.spirit.earned} / {bonusProgress.spirit.total}
            </span>
            <div className="progress-track">
              <div
                className="progress-fill spirit"
                style={{
                  width: `${(bonusProgress.spirit.earned / bonusProgress.spirit.total) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="stat-tile">
            <span className="stat-label">Ascendancy Points</span>
            <span className="stat-value">
              {bonusProgress.ascendancyPoints.earned} / {bonusProgress.ascendancyPoints.total}
            </span>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${(bonusProgress.ascendancyPoints.earned / bonusProgress.ascendancyPoints.total) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Personalized Guidance: What You Need & How to Achieve It */}
      <section className="grimoire-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Compass size={19} /> Your Personalized Zero-to-Hero Roadmap
            </h2>
            <p className="card-subtitle">
              Computed dynamically from {character.name}’s Level ({character.level}), Act ({character.currentAct}),
              completed missions, and elemental resistances.
            </p>
          </div>
          <span className="badge badge-gold">Top {diag.directives.length} Priorities</span>
        </div>

        <div style={{ display: 'grid', gap: 14 }}>
          {diag.directives.map((dir) => (
            <article key={dir.id} className={`directive-card ${dir.priority}`}>
              <div className="card-header" style={{ marginBottom: 4 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div className="filter-row">
                    <span
                      className={`badge ${
                        dir.priority === 'critical'
                          ? 'badge-crimson'
                          : dir.priority === 'high'
                            ? 'badge-amber'
                            : 'badge-teal'
                      }`}
                    >
                      {dir.priority === 'critical'
                        ? 'Urgent Fix'
                        : dir.priority === 'high'
                          ? 'High Impact'
                          : 'Next Objective'}
                    </span>
                    <span className="badge">{dir.category}</span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem' }}>{dir.title}</h3>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-gold"
                  onClick={() =>
                    onNavigate(dir.targetTab, {
                      act: dir.targetAct,
                      questId: dir.targetQuestId,
                    })
                  }
                >
                  Open Guide <ArrowRight size={14} />
                </button>
              </div>

              <p style={{ fontSize: '0.88rem', color: 'var(--text-parchment)' }}>
                {dir.whyItMatters}
              </p>

              <div>
                <span className="stat-label">Possible Ways to Achieve This</span>
                <ul className="directive-ways">
                  {dir.possibleWays.map((way) => (
                    <li key={way}>{way}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Resistance Audit + Active Build Snapshot */}
      <div className="grid-2">
        <section className={`grimoire-card ${diag.resStatus === 'critical' ? 'danger' : ''}`}>
          <div className="card-header">
            <div>
              <h2 className="card-title">
                {diag.resStatus === 'capped' ? (
                  <CheckCircle2 size={19} color="#4ec4b8" />
                ) : (
                  <ShieldAlert size={19} color="#e05656" />
                )}
                Resistance &amp; Defense Readiness
              </h2>
              <p className="card-subtitle">
                Target for {diag.currentActGuide.name}:{' '}
                <strong>{diag.currentActGuide.recommendedRes}% Elemental Res</strong>
              </p>
            </div>
            <span
              className={`badge ${
                diag.resStatus === 'capped'
                  ? 'badge-teal'
                  : diag.resStatus === 'caution'
                    ? 'badge-amber'
                    : 'badge-crimson'
              }`}
            >
              {diag.resStatus === 'capped'
                ? 'Ready for Act'
                : diag.resStatus === 'caution'
                  ? 'Needs Top-Up'
                  : 'Dangerously Low'}
            </span>
          </div>

          <div style={{ display: 'grid', gap: 11 }}>
            {resRows.map((row) => {
              const target = row.label === 'Chaos Res' ? 20 : diag.currentActGuide.recommendedRes;
              const pct = Math.max(0, Math.min(100, ((row.value + 20) / 95) * 100));
              const low = row.label !== 'Chaos Res' && row.value < target;
              return (
                <div key={row.label} style={{ display: 'grid', gap: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
                    <span>{row.label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: low ? '#ff9c9c' : 'var(--text-ivory)' }}>
                      {row.value}% {low ? `(aim for ${target}%)` : '✓'}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: row.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="filter-row" style={{ marginTop: 14, justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Life: <strong style={{ color: 'var(--text-ivory)' }}>{character.stats.life}</strong> · ES:{' '}
              <strong style={{ color: 'var(--text-ivory)' }}>{character.stats.energyShield}</strong> · Spirit:{' '}
              <strong style={{ color: 'var(--spirit)' }}>{character.stats.spirit}</strong>
            </span>
            <button type="button" className="btn btn-sm" onClick={() => onNavigate('codex')}>
              Resistance Calculator
            </button>
          </div>
        </section>

        <section className="grimoire-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Swords size={19} /> Active Build Blueprint
              </h2>
              <p className="card-subtitle">
                Matched to your {character.className}
                {character.ascendancy !== 'None' ? ` (${character.ascendancy})` : ''}
              </p>
            </div>
            <button type="button" className="btn btn-sm" onClick={() => onNavigate('builds')}>
              All Builds
            </button>
          </div>

          {diag.activeBuild ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="filter-row">
                <span className="badge badge-gold">{diag.activeBuild.ascendancy}</span>
                <span className="badge badge-teal">{diag.activeBuild.difficulty}</span>
                <span className="badge">{diag.activeBuild.budget}</span>
              </div>
              <h3 style={{ fontSize: '1.1rem' }}>{diag.activeBuild.title}</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-parchment)' }}>
                {diag.activeBuild.summary}
              </p>

              {(() => {
                const stage =
                  character.currentAct <= 2
                    ? diag.activeBuild.skillProgression[0]
                    : character.currentAct <= 4
                      ? diag.activeBuild.skillProgression[
                          Math.min(1, diag.activeBuild.skillProgression.length - 1)
                        ]
                      : diag.activeBuild.skillProgression[
                          diag.activeBuild.skillProgression.length - 1
                        ];
                return (
                  <div className="stat-tile">
                    <span className="stat-label">Your Current Stage ({stage.stageLabel})</span>
                    <div style={{ fontSize: '0.85rem' }}>
                      <strong>Main Skill:</strong> {stage.primarySkill}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--gold-bright)' }}>
                      Supports: {stage.supports.join(' · ')}
                    </div>
                    <div style={{ fontSize: '0.81rem', color: 'var(--spirit)' }}>
                      Spirit Auras: {stage.spiritAuras.join(', ')}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            <p className="card-subtitle">Choose a target build in Build Forge to lock in skill guides.</p>
          )}
        </section>
      </div>

      {/* Missing Permanent Bonuses + Patch Notes Affecting Your Class */}
      <div className="grid-2">
        <section className="grimoire-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Zap size={19} /> Unclaimed Permanent Bonuses
              </h2>
              <p className="card-subtitle">
                Every permanent Passive Point, Spirit Skull, Resistance &amp; Life/Mana bonus remaining.
              </p>
            </div>
            <span className="badge badge-amber">
              {bonusProgress.missingBonusQuests.length} Remaining
            </span>
          </div>

          {bonusProgress.missingBonusQuests.length === 0 ? (
            <div className="stat-tile">
              <strong style={{ color: 'var(--teal)' }}>All Campaign Permanent Bonuses Claimed!</strong>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-parchment)' }}>
                Your Exile has claimed all 24 Passive Points, 100 Spirit, Resistances, and Ascendancy milestones.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
              {bonusProgress.missingBonusQuests.slice(0, 6).map((q) => (
                <div
                  key={q.id}
                  className="stat-tile"
                  style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div>
                    <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                      Act {q.act}: {q.permanentReward?.label}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {q.title} · {q.zoneRoute}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onNavigate('campaign', { act: q.act, questId: q.id })}
                  >
                    Go
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="grimoire-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Flame size={19} /> Latest Patch Impact on {character.className}
              </h2>
              <p className="card-subtitle">
                Key Patch 1.0–1.0.0c changes relevant to your active character.
              </p>
            </div>
            <button type="button" className="btn btn-sm" onClick={() => onNavigate('patches')}>
              All Patches
            </button>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {diag.relevantPatchChanges.slice(0, 4).map((chg, idx) => (
              <div key={`${chg.version}-${idx}`} className="stat-tile">
                <div className="filter-row">
                  <span className="badge badge-gold">v{chg.version}</span>
                  <span className="badge badge-teal">{chg.impactLevel}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{chg.category}</span>
                </div>
                <strong style={{ fontSize: '0.88rem' }}>{chg.headline}</strong>
                <p style={{ fontSize: '0.81rem', color: 'var(--text-parchment)' }}>{chg.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {character.notes && (
        <section className="grimoire-card">
          <div className="filter-row" style={{ marginBottom: 6 }}>
            <AlertTriangle size={16} color="#dfb863" />
            <strong style={{ fontSize: '0.9rem' }}>Your Character Journal Note</strong>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-parchment)' }}>{character.notes}</p>
        </section>
      )}
    </div>
  );
}
