import { useState } from 'react';
import {
  BookOpen,
  Compass,
  Download,
  ExternalLink,
  Flame,
  Plus,
  Sparkles,
  Swords,
} from 'lucide-react';
import { AttributeTriBar, ClassCrest, HERO_ARTWORK, LifeEsGlobe, SpiritOrbGauge } from './PoEVisuals';
import { POE2_CLASSES, getAscendanciesForClass } from '../data/classes';
import { BUILD_GUIDES } from '../data/builds';
import type {
  AppMeta,
  AscendancyName,
  CharacterProfile,
  PoeClassName,
} from '../types/poe2';

interface ExileEntryHubProps {
  meta: AppMeta;
  initialError: string | null;
  onImportPob: (code: string, options?: { name?: string }) => Promise<void>;
  onCreateCharacter: (
    payload: Omit<CharacterProfile, 'id' | 'source' | 'updatedAt'>,
  ) => Promise<void>;
  onStartDemo: () => Promise<void>;
}

export function ExileEntryHub({
  meta,
  initialError,
  onImportPob,
  onCreateCharacter,
  onStartDemo,
}: ExileEntryHubProps) {
  const [mode, setMode] = useState<'pob' | 'manual'>('pob');
  const [pobCode, setPobCode] = useState('');
  const [pobName, setPobName] = useState('');

  // Quick manual setup state
  const [name, setName] = useState('');
  const [className, setClassName] = useState<PoeClassName>('Ranger');
  const [ascendancy, setAscendancy] = useState<AscendancyName>('None');
  const [level, setLevel] = useState(1);
  const [currentAct, setCurrentAct] = useState(1);
  const [fireRes, setFireRes] = useState(25);
  const [coldRes, setColdRes] = useState(25);
  const [lightningRes, setLightningRes] = useState(25);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    if (!pobCode.trim()) {
      setError('Paste your PoB2 Export Code (from poe.ninja) or https://pobb.in/... link first.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onImportPob(pobCode.trim(), { name: pobName.trim() || undefined });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not decode PoB2 export code.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Enter your character name (at least 2 characters).');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const matchedBuild = BUILD_GUIDES.find((b) => b.className === className)?.id ?? null;
      await onCreateCharacter({
        name: name.trim(),
        className,
        ascendancy,
        level,
        currentAct,
        league: meta.league,
        targetBuildId: matchedBuild,
        stats: {
          life: Math.max(90, 50 + level * 24),
          energyShield: 0,
          spirit: currentAct >= 5 ? 100 : currentAct >= 3 ? 60 : 30,
          fireRes,
          coldRes,
          lightningRes,
          chaosRes: 0,
        },
        completedQuests: [],
        notes: '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create character.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-gate" style={{ padding: '26px 18px' }}>
      <div style={{ maxWidth: 1060, width: '100%', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Cinematic Brand Hero */}
        <section
          className="visual-hero-banner"
          style={{ backgroundImage: `url('${HERO_ARTWORK}')` }}
        >
          <div className="visual-hero-overlay">
            <div className="hud-row">
              <div>
                <div className="filter-row" style={{ marginBottom: 8 }}>
                  <span className="badge badge-gold">
                    <Sparkles size={13} /> Patch {meta.latestPatch} · {meta.league}
                  </span>
                  <span className="badge badge-teal">No Account Login Required</span>
                </div>
                <h1 className="hero-title">PoE2-ark</h1>
                <p className="card-subtitle" style={{ fontSize: '0.98rem', maxWidth: 620 }}>
                  Visual Path of Exile 2 Superapp — personalized 6-Act walkthrough, side quests, linked
                  skill gems, mechanics simulator &amp; 1.0 patch tracker built around <strong>your character</strong>.
                </p>
              </div>
              <div className="hud-globes-group">
                <LifeEsGlobe life={2150} energyShield={620} size={88} />
                <SpiritOrbGauge spirit={100} maxSpirit={100} size={88} />
              </div>
            </div>

            <div className="grid-4">
              <div className="feature-visual-tile">
                <div className="filter-row">
                  <Compass size={16} color="#dfb863" />
                  <strong style={{ fontSize: '0.85rem' }}>Exile’s Compass</strong>
                </div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-parchment)' }}>
                  Live Life/Res HUD &amp; next-step priorities
                </span>
              </div>
              <div className="feature-visual-tile">
                <div className="filter-row">
                  <BookOpen size={16} color="#4ec4b8" />
                  <strong style={{ fontSize: '0.85rem' }}>Acts 1–6 + Atlas</strong>
                </div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-parchment)' }}>
                  All 24 Passives, 100 Spirit &amp; boss cues
                </span>
              </div>
              <div className="feature-visual-tile">
                <div className="filter-row">
                  <Swords size={16} color="#e85454" />
                  <strong style={{ fontSize: '0.85rem' }}>Gem Socket Forge</strong>
                </div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-parchment)' }}>
                  All 10 classes &amp; 26 Ascendancies
                </span>
              </div>
              <div className="feature-visual-tile">
                <div className="filter-row">
                  <Flame size={16} color="#b084f7" />
                  <strong style={{ fontSize: '0.85rem' }}>Codex &amp; 1.0 Patches</strong>
                </div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-parchment)' }}>
                  Survival sim, currency orbs &amp; class meta
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Primary PoB2 Export Code Import Card */}
        <section className="grimoire-card highlight">
          <div className="hud-row" style={{ marginBottom: 16 }}>
            <div className="filter-row">
              <button
                type="button"
                className={`pill-btn ${mode === 'pob' ? 'active' : ''}`}
                onClick={() => {
                  setMode('pob');
                  setError(null);
                }}
              >
                <Download size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
                ★ Import My Real Character (PoB2 Code / pobb.in)
              </button>
              <button
                type="button"
                className={`pill-btn ${mode === 'manual' ? 'active' : ''}`}
                onClick={() => {
                  setMode('manual');
                  setError(null);
                }}
              >
                <Plus size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
                10-Second Manual Setup
              </button>
            </div>

            <button
              type="button"
              className="btn btn-sm"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError(null);
                try {
                  await onStartDemo();
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Unable to start preview.');
                } finally {
                  setBusy(false);
                }
              }}
            >
              Preview with Sample Exiles
            </button>
          </div>

          {error && (
            <div className="boss-box" role="alert" style={{ marginBottom: 14 }}>
              <strong>Notice:</strong> {error}
            </div>
          )}

          {mode === 'pob' ? (
            <form onSubmit={handleImport} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <h2 className="card-title" style={{ marginBottom: 4 }}>
                  How to Get Your PoB2 Export Code in 30 Seconds (Any Browser — Mac / Windows)
                </h2>
                <p className="card-subtitle">
                  Grinding Gear Games keeps PoE 2 character profiles behind OAuth—using{' '}
                  <strong>poe.ninja</strong> (which already has official GGG access) lets you copy your exact
                  character code in seconds with zero app download.
                </p>
              </div>

              <div className="grid-4">
                <div className="stat-tile">
                  <span className="badge badge-gold" style={{ alignSelf: 'flex-start' }}>
                    Step 1 · Privacy
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                    Open{' '}
                    <a
                      href="https://www.pathofexile.com/my-account/privacy"
                      target="_blank"
                      rel="noreferrer"
                    >
                      PoE Privacy Settings <ExternalLink size={11} style={{ verticalAlign: '-1px' }} />
                    </a>{' '}
                    and make sure <strong>Hide Characters</strong> is unchecked.
                  </span>
                </div>

                <div className="stat-tile">
                  <span className="badge badge-gold" style={{ alignSelf: 'flex-start' }}>
                    Step 2 · Connect
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                    Open{' '}
                    <a href="https://poe.ninja/poe2" target="_blank" rel="noreferrer">
                      poe.ninja/poe2 <ExternalLink size={11} style={{ verticalAlign: '-1px' }} />
                    </a>{' '}
                    → click <strong>Log in / Account</strong> and connect your Path of Exile account.
                  </span>
                </div>

                <div className="stat-tile">
                  <span className="badge badge-gold" style={{ alignSelf: 'flex-start' }}>
                    Step 3 · Copy Code
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                    Open your character profile on <strong>poe.ninja</strong> and click{' '}
                    <strong>Copy PoB Code</strong> *(or copy a <code>pobb.in</code> link from PoB2 desktop)*.
                  </span>
                </div>

                <div className="stat-tile">
                  <span className="badge badge-teal" style={{ alignSelf: 'flex-start' }}>
                    Step 4 · Paste Below
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                    Paste your code below to auto-import <strong>Class, Level, Life, ES, Spirit, Resistances, Gems &amp; Gear</strong>!
                  </span>
                </div>
              </div>

              <label className="field-label">
                Paste PoB2 Export Code (from poe.ninja / PoB2) OR https://pobb.in/... Link
                <textarea
                  className="ark-textarea"
                  rows={3}
                  required
                  placeholder="eNrtW1tv2zYQf...   OR   https://pobb.in/AbCdEf123456"
                  value={pobCode}
                  onChange={(e) => setPobCode(e.target.value)}
                />
              </label>

              <div className="hud-row">
                <label className="field-label" style={{ flex: 1, maxWidth: 340 }}>
                  Character Name (optional override)
                  <input
                    type="text"
                    className="ark-input"
                    maxLength={40}
                    placeholder="Leave blank to use imported name"
                    value={pobName}
                    onChange={(e) => setPobName(e.target.value)}
                  />
                </label>

                <button
                  type="submit"
                  className="btn btn-gold"
                  style={{ padding: '12px 24px', alignSelf: 'flex-end' }}
                  disabled={busy || !pobCode.trim()}
                >
                  <Download size={16} /> {busy ? 'Importing Your Exile...' : 'Import My Real Character'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <span className="stat-label" style={{ display: 'block', marginBottom: 8 }}>
                  Pick Your Path of Exile 2 Class
                </span>
                <div className="class-gallery-grid">
                  {POE2_CLASSES.map((cls) => (
                    <button
                      key={cls.name}
                      type="button"
                      className={`class-tile ${className === cls.name ? 'active' : ''}`}
                      onClick={() => {
                        setClassName(cls.name);
                        setAscendancy('None');
                      }}
                    >
                      <ClassCrest className={cls.name} size={42} />
                      <strong style={{ fontSize: '0.84rem', color: 'var(--gold-bright)' }}>
                        {cls.name}
                      </strong>
                      <AttributeTriBar className={cls.name} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid-4">
                <label className="field-label">
                  Character Name
                  <input
                    type="text"
                    className="ark-input"
                    required
                    minLength={2}
                    maxLength={40}
                    placeholder="Your in-game name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>

                <label className="field-label">
                  Ascendancy
                  <select
                    className="ark-select"
                    value={ascendancy}
                    onChange={(e) => setAscendancy(e.target.value as AscendancyName)}
                  >
                    {getAscendanciesForClass(className).map((asc) => (
                      <option key={asc} value={asc}>
                        {asc}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-label">
                  Current Level
                  <input
                    type="number"
                    className="ark-input"
                    min={1}
                    max={100}
                    value={level}
                    onChange={(e) => setLevel(Number(e.target.value))}
                  />
                </label>

                <label className="field-label">
                  Current Act
                  <select
                    className="ark-select"
                    value={currentAct}
                    onChange={(e) => setCurrentAct(Number(e.target.value))}
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        Act {n}
                      </option>
                    ))}
                    <option value={7}>Endgame Atlas</option>
                  </select>
                </label>
              </div>

              <div className="grid-3">
                <label className="field-label">
                  Fire Res: {fireRes}%
                  <input type="range" min={-60} max={90} value={fireRes} onChange={(e) => setFireRes(Number(e.target.value))} />
                </label>
                <label className="field-label">
                  Cold Res: {coldRes}%
                  <input type="range" min={-60} max={90} value={coldRes} onChange={(e) => setColdRes(Number(e.target.value))} />
                </label>
                <label className="field-label">
                  Lightning Res: {lightningRes}%
                  <input type="range" min={-60} max={90} value={lightningRes} onChange={(e) => setLightningRes(Number(e.target.value))} />
                </label>
              </div>

              <button
                type="submit"
                className="btn btn-gold"
                style={{ alignSelf: 'flex-start', padding: '11px 22px' }}
                disabled={busy || name.trim().length < 2}
              >
                <Sparkles size={16} /> {busy ? 'Saving Your Exile...' : 'Start Guiding My Exile'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
