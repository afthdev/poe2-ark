import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Compass,
  Download,
  Flame,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  ACT_ARTWORK,
  AttributeTriBar,
  CircularProgressRing,
  ClassCrest,
  ElementalResMatrix,
  GemSocketChain,
  LifeEsGlobe,
  SpiritOrbGauge,
} from './PoEVisuals';
import type { AppTab, CharacterProfile } from '../types/poe2';
import { analyzeCharacter } from '../utils/recommendations';

interface CompassDashboardProps {
  character: CharacterProfile;
  onNavigate: (tab: AppTab, opts?: { act?: number; questId?: string }) => void;
  onQuickUpdate: (patch: Partial<CharacterProfile>) => Promise<void>;
  onSyncPob: (code: string, options?: { name?: string; characterId?: string }) => Promise<void>;
}

export function CompassDashboard({
  character,
  onNavigate,
  onQuickUpdate,
  onSyncPob,
}: CompassDashboardProps) {
  const [gemView, setGemView] = useState<'pob' | 'target'>(
    character.pobData?.skills?.length ? 'pob' : 'target',
  );
  const [pobModalOpen, setPobModalOpen] = useState(false);
  const [pobInput, setPobInput] = useState('');
  const [pobBusy, setPobBusy] = useState(false);
  const [pobError, setPobError] = useState<string | null>(null);

  const diag = analyzeCharacter(character);
  const { bonusProgress } = diag;
  const actArt = ACT_ARTWORK[character.currentAct] || ACT_ARTWORK[1];

  const activeStage = diag.activeBuild
    ? character.currentAct <= 2
      ? diag.activeBuild.skillProgression[0]
      : character.currentAct <= 4
        ? diag.activeBuild.skillProgression[
            Math.min(1, diag.activeBuild.skillProgression.length - 1)
          ]
        : diag.activeBuild.skillProgression[diag.activeBuild.skillProgression.length - 1]
    : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Cinematic Visual Character HUD */}
      <section
        className="visual-hero-banner"
        style={{ backgroundImage: `url('${actArt}')` }}
      >
        <div className="visual-hero-overlay">
          <div className="hud-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <ClassCrest className={character.className} size={64} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div className="filter-row">
                  <span className="badge badge-gold">
                    Lv {character.level} {character.className}
                    {character.ascendancy !== 'None' ? ` · ${character.ascendancy}` : ''}
                  </span>
                  <span className="badge badge-teal">{diag.currentActGuide.name}</span>
                  <span className="badge badge-spirit">{character.source.toUpperCase()}</span>
                </div>
                <h1 style={{ fontSize: '1.75rem', color: 'var(--gold-bright)' }}>
                  Exile’s Compass — {character.name}
                </h1>
                <div style={{ maxWidth: 260 }}>
                  <AttributeTriBar className={character.className} />
                </div>
              </div>
            </div>

            {/* Iconic PoE Life, Spirit & Mastery Visual Globes */}
            <div className="hud-globes-group">
              <LifeEsGlobe
                life={character.stats.life}
                energyShield={character.stats.energyShield}
                size={98}
              />
              <SpiritOrbGauge
                spirit={character.stats.spirit}
                maxSpirit={100}
                size={98}
              />
              <CircularProgressRing
                percent={diag.overallProgressPct}
                label={`${diag.overallProgressPct}%`}
                sublabel="CAMPAIGN"
                color="#4ec4b8"
                size={94}
              />
            </div>
          </div>

          <div className="hud-row" style={{ paddingTop: 6, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-parchment)' }}>
              {diag.levelMessage}
            </span>
            <div className="filter-row">
              <button
                type="button"
                className="btn btn-sm btn-gold"
                onClick={() => {
                  setPobError(null);
                  setPobModalOpen(true);
                }}
              >
                <Download size={14} /> Sync PoB2 / pobb.in
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onQuickUpdate({ level: Math.min(100, character.level + 1) })}
              >
                +1 Level
              </button>
              <button type="button" className="btn btn-sm" onClick={() => onNavigate('vault')}>
                Tune Stats
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Permanent Bonus Visual Trophy Shelf */}
      <section className="trophy-shelf" aria-label="Permanent Campaign Bonuses">
        <div className={`trophy-medallion ${bonusProgress.passivePoints.earned > 0 ? 'lit' : ''}`}>
          <div className="trophy-icon-orb" style={{ color: '#4ec4b8', background: 'var(--teal-dim)' }}>
            <Sparkles size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <span className="stat-label">Passive Points</span>
            <div className="stat-value">
              {bonusProgress.passivePoints.earned}
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                /{bonusProgress.passivePoints.total}
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill teal"
                style={{ width: `${(bonusProgress.passivePoints.earned / 24) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className={`trophy-medallion ${bonusProgress.spirit.earned > 0 ? 'lit' : ''}`}>
          <div className="trophy-icon-orb" style={{ color: '#b084f7', background: 'var(--spirit-dim)' }}>
            <Zap size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <span className="stat-label">Permanent Spirit</span>
            <div className="stat-value">
              {bonusProgress.spirit.earned}
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/100</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill spirit"
                style={{ width: `${bonusProgress.spirit.earned}%` }}
              />
            </div>
          </div>
        </div>

        <div className={`trophy-medallion ${bonusProgress.ascendancyPoints.earned > 0 ? 'lit' : ''}`}>
          <div className="trophy-icon-orb" style={{ color: '#dfb863', background: 'var(--gold-dim)' }}>
            <Award size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <span className="stat-label">Ascendancy</span>
            <div className="stat-value">
              {bonusProgress.ascendancyPoints.earned}
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/8</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${(bonusProgress.ascendancyPoints.earned / 8) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className={`trophy-medallion ${bonusProgress.elementalRes.earned > 0 ? 'lit' : ''}`}>
          <div className="trophy-icon-orb" style={{ color: '#e85454', background: 'var(--crimson-dim)' }}>
            <Flame size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <span className="stat-label">Shrine Ele Res</span>
            <div className="stat-value">
              +{bonusProgress.elementalRes.earned}%
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/30%</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${(bonusProgress.elementalRes.earned / 30) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Elemental Resistance Shield Matrix + Active Gem Socket Visualizer */}
      <div className="grid-2">
        <section className={`grimoire-card ${diag.resStatus === 'critical' ? 'danger' : ''}`}>
          <div className="card-header">
            <div>
              <h2 className="card-title">
                {diag.resStatus === 'capped' ? (
                  <CheckCircle2 size={19} color="#4ec4b8" />
                ) : (
                  <ShieldAlert size={19} color="#e85454" />
                )}
                Elemental Resistance Matrix
              </h2>
              <p className="card-subtitle">
                Act {character.currentAct} Target: <strong>{diag.currentActGuide.recommendedRes}%</strong>
              </p>
            </div>
            <button type="button" className="btn btn-sm" onClick={() => onNavigate('codex')}>
              Damage Sim
            </button>
          </div>

          <ElementalResMatrix
            fire={character.stats.fireRes}
            cold={character.stats.coldRes}
            lightning={character.stats.lightningRes}
            chaos={character.stats.chaosRes}
            target={diag.currentActGuide.recommendedRes}
          />
        </section>

        <section className="grimoire-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Swords size={19} />{' '}
                {gemView === 'pob' && character.pobData?.skills?.length
                  ? 'Your Imported PoB2 Gems'
                  : 'Target Skill Socket Chain'}
              </h2>
              <p className="card-subtitle">
                {gemView === 'pob' && character.pobData?.skills?.length
                  ? character.pobData.dps
                    ? `Imported PoB2 DPS: ${character.pobData.dps.toLocaleString()}`
                    : 'Synced directly from your Path of Building 2 export'
                  : diag.activeBuild
                    ? `${diag.activeBuild.title} · ${activeStage?.stageLabel}`
                    : 'Select a target build in Build Forge'}
              </p>
            </div>
            <div className="filter-row">
              {character.pobData?.skills && character.pobData.skills.length > 0 && (
                <>
                  <button
                    type="button"
                    className={`pill-btn ${gemView === 'pob' ? 'active' : ''}`}
                    onClick={() => setGemView('pob')}
                  >
                    My PoB2
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${gemView === 'target' ? 'active' : ''}`}
                    onClick={() => setGemView('target')}
                  >
                    Recommended
                  </button>
                </>
              )}
              <button type="button" className="btn btn-sm" onClick={() => onNavigate('builds')}>
                Forge
              </button>
            </div>
          </div>

          {gemView === 'pob' && character.pobData?.skills?.length ? (
            <GemSocketChain
              primarySkill={character.pobData.skills[0].mainSkill}
              supports={character.pobData.skills[0].supports}
              spiritAuras={character.pobData.skills.slice(1).map((s) => s.mainSkill)}
            />
          ) : (
            activeStage && (
              <GemSocketChain
                primarySkill={activeStage.primarySkill}
                supports={activeStage.supports}
                spiritAuras={activeStage.spiritAuras}
              />
            )
          )}
        </section>
      </div>

      {/* Equipped Gear Strip (shown when imported via PoB2) */}
      {character.pobData?.gear && character.pobData.gear.length > 0 && (
        <section className="grimoire-card">
          <div className="card-header" style={{ marginBottom: 10 }}>
            <h2 className="card-title">
              <Shield size={18} /> Equipped Gear (Synced from PoB2)
            </h2>
            {character.pobData.dps && (
              <span className="badge badge-gold">
                PoB2 DPS: {character.pobData.dps.toLocaleString()}
              </span>
            )}
          </div>
          <div className="class-gallery-grid">
            {character.pobData.gear.map((item) => (
              <div key={`${item.slot}-${item.itemName}`} className="stat-tile">
                <span className="stat-label">{item.slot}</span>
                <strong style={{ fontSize: '0.82rem', color: 'var(--gold-bright)' }}>
                  {item.itemName}
                </strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Compact Scannable Priority Directives */}
      <section className="grimoire-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Compass size={19} /> Next Best Moves for {character.name}
            </h2>
            <p className="card-subtitle">
              Expand any priority to see exact routes and crafting shortcuts.
            </p>
          </div>
          <span className="badge badge-gold">{diag.directives.length} Active Directives</span>
        </div>

        <div className="grid-2">
          {diag.directives.map((dir, index) => (
            <article key={dir.id} className={`directive-card ${dir.priority}`}>
              <div className="card-header" style={{ marginBottom: 2 }}>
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
                      ? 'URGENT'
                      : dir.priority === 'high'
                        ? 'HIGH IMPACT'
                        : 'NEXT STEP'}
                  </span>
                  <span className="badge">{dir.category}</span>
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
                  Go <ArrowRight size={13} />
                </button>
              </div>

              <h3 style={{ fontSize: '1.02rem', color: 'var(--gold-bright)' }}>{dir.title}</h3>

              <details className="grimoire-drawer" open={index === 0}>
                <summary>
                  <span>How to achieve this ({dir.possibleWays.length} paths)</span>
                  <ChevronDown size={15} />
                </summary>
                <ul className="directive-ways">
                  {dir.possibleWays.map((way) => (
                    <li key={way}>{way}</li>
                  ))}
                </ul>
              </details>
            </article>
          ))}
        </div>
      </section>

      {/* Unclaimed Bonuses & Patch Impact Strip */}
      <div className="grid-2">
        <section className="grimoire-card">
          <div className="card-header">
            <h2 className="card-title">
              <Zap size={18} /> Missing Permanent Upgrades
            </h2>
            <span className="badge badge-amber">{bonusProgress.missingBonusQuests.length} Left</span>
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {bonusProgress.missingBonusQuests.slice(0, 4).map((q) => (
              <div
                key={q.id}
                className="stat-tile"
                style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div>
                  <span className="badge badge-gold" style={{ marginRight: 6 }}>
                    Act {q.act}
                  </span>
                  <strong style={{ fontSize: '0.86rem' }}>{q.permanentReward?.label}</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {q.zoneRoute}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onNavigate('campaign', { act: q.act, questId: q.id })}
                >
                  Map
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="grimoire-card">
          <div className="card-header">
            <h2 className="card-title">
              <Flame size={18} /> Patch 1.0 Alerts · {character.className}
            </h2>
            <button type="button" className="btn btn-sm" onClick={() => onNavigate('patches')}>
              All Patches
            </button>
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {diag.relevantPatchChanges.slice(0, 3).map((chg, idx) => (
              <div key={`${chg.version}-${idx}`} className="stat-tile">
                <div className="filter-row">
                  <span className="badge badge-gold">v{chg.version}</span>
                  <span className="badge badge-teal">{chg.impactLevel}</span>
                </div>
                <strong style={{ fontSize: '0.86rem' }}>{chg.headline}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Accessible Quick PoB2 Sync Modal */}
      {pobModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="pob-sync-title">
          <form
            className="modal-card"
            style={{ maxWidth: 520 }}
            onSubmit={async (e) => {
              e.preventDefault();
              if (!pobInput.trim()) return;
              setPobBusy(true);
              setPobError(null);
              try {
                await onSyncPob(pobInput.trim(), { characterId: character.id });
                setPobInput('');
                setPobModalOpen(false);
                setGemView('pob');
              } catch (err) {
                setPobError(err instanceof Error ? err.message : 'Sync failed.');
              } finally {
                setPobBusy(false);
              }
            }}
          >
            <h3 id="pob-sync-title" style={{ color: 'var(--gold-bright)' }}>
              Update {character.name} from Path of Building 2
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-parchment)' }}>
              Paste a fresh <strong>https://pobb.in/...</strong> share link or raw PoB2 export code.
              Updates your Level, Life, ES, Spirit, Resistances, Gems &amp; Gear while keeping all checked
              campaign quests intact.
            </p>
            {pobError && (
              <div className="boss-box" role="alert">
                {pobError}
              </div>
            )}
            <textarea
              className="ark-textarea"
              rows={3}
              required
              placeholder="https://pobb.in/AbCdEf123456   OR   eNrtW1tv2zYQf..."
              value={pobInput}
              onChange={(e) => setPobInput(e.target.value)}
            />
            <div className="filter-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-sm" onClick={() => setPobModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-gold" disabled={pobBusy || !pobInput.trim()}>
                <Download size={14} /> {pobBusy ? 'Syncing...' : 'Sync PoB2 Data'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
