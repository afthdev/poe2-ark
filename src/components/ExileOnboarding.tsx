import { useState } from 'react';
import { Download, ExternalLink, LogOut, Plus, Shield, Sparkles } from 'lucide-react';
import { AttributeTriBar, ClassCrest, HERO_ARTWORK } from './PoEVisuals';
import { POE2_CLASSES, getAscendanciesForClass } from '../data/classes';
import { BUILD_GUIDES } from '../data/builds';
import type {
  AscendancyName,
  CharacterProfile,
  PoeClassName,
  ProviderStatus,
  SafeUser,
} from '../types/poe2';

interface ExileOnboardingProps {
  user: SafeUser;
  providers: ProviderStatus;
  onCreateCharacter: (
    payload: Omit<CharacterProfile, 'id' | 'source' | 'updatedAt'>,
  ) => Promise<void>;
  onImportPob: (code: string, options?: { name?: string; characterId?: string }) => Promise<void>;
  onLogout: () => Promise<void>;
}

export function ExileOnboarding({
  user,
  providers,
  onCreateCharacter,
  onImportPob,
  onLogout,
}: ExileOnboardingProps) {
  // PoB2 Import is the default primary experience
  const [mode, setMode] = useState<'pob' | 'create'>('pob');

  // PoB2 import form
  const [pobCode, setPobCode] = useState('');
  const [pobName, setPobName] = useState('');

  // Manual create form
  const [name, setName] = useState('');
  const [className, setClassName] = useState<PoeClassName>('Ranger');
  const [ascendancy, setAscendancy] = useState<AscendancyName>('None');
  const [level, setLevel] = useState(1);
  const [currentAct, setCurrentAct] = useState(1);
  const [fireRes, setFireRes] = useState(25);
  const [coldRes, setColdRes] = useState(25);
  const [lightningRes, setLightningRes] = useState(25);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    if (!pobCode.trim()) {
      setError('Paste your https://pobb.in/... share link or raw PoB2 export code first.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onImportPob(pobCode.trim(), { name: pobName.trim() || undefined });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not import PoB2 build.');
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
        league: providers.league,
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
      <div style={{ maxWidth: 980, width: '100%', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Authenticated Steam Welcome Banner */}
        <section
          className="visual-hero-banner"
          style={{ backgroundImage: `url('${HERO_ARTWORK}')` }}
        >
          <div className="visual-hero-overlay">
            <div className="hud-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={`${user.displayName} avatar`}
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 12,
                      border: '2px solid var(--gold-bright)',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <div className="ark-brand-crest" style={{ width: 56, height: 56 }}>
                    <Shield size={26} />
                  </div>
                )}
                <div>
                  <div className="filter-row" style={{ marginBottom: 4 }}>
                    <span className="badge badge-teal">
                      Signed in via {user.authProvider.toUpperCase()}
                    </span>
                    {user.linkedProviders.steam.connected && (
                      <span className="badge badge-gold">
                        Steam ID {user.linkedProviders.steam.steamIdMasked}
                      </span>
                    )}
                  </div>
                  <h1 style={{ fontSize: '1.6rem', color: 'var(--gold-bright)' }}>
                    Welcome, {user.displayName} — Sync Your Real PoE 2 Exile
                  </h1>
                  <p className="card-subtitle">
                    Paste a <strong>pobb.in link</strong> or <strong>Path of Building 2 code</strong> to
                    pull your real Class, Level, Life, ES, Resistances, Skill Gems &amp; Gear automatically.
                  </p>
                </div>
              </div>

              <button type="button" className="btn btn-sm" onClick={onLogout}>
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </div>
        </section>

        {/* Primary Import & Setup Card */}
        <section className="grimoire-card highlight">
          <div className="filter-row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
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
                ★ Import via Path of Building 2 / pobb.in (Recommended)
              </button>
              <button
                type="button"
                className={`pill-btn ${mode === 'create' ? 'active' : ''}`}
                onClick={() => {
                  setMode('create');
                  setError(null);
                }}
              >
                <Plus size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
                Quick Manual Setup
              </button>
            </div>

            {providers.gggOAuthConfigured && (
              <a className="btn btn-sm btn-gold" href="/api/auth/ggg/start">
                <Sparkles size={14} /> Connect GGG PoE 2 OAuth
              </a>
            )}
          </div>

          {error && (
            <div className="boss-box" role="alert" style={{ marginBottom: 14 }}>
              <strong>Import Notice:</strong> {error}
            </div>
          )}

          {mode === 'pob' ? (
            <form onSubmit={handleImport} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Visual 4-Step PoB2 Guide */}
              <div className="grid-4">
                <div className="stat-tile">
                  <span className="badge badge-gold" style={{ alignSelf: 'flex-start' }}>1. Open PoB2</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                    Launch{' '}
                    <a
                      href="https://pathofbuilding.community/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Path of Building 2 <ExternalLink size={11} style={{ verticalAlign: '-1px' }} />
                    </a>{' '}
                    (free official community app).
                  </span>
                </div>
                <div className="stat-tile">
                  <span className="badge badge-gold" style={{ alignSelf: 'flex-start' }}>2. Pull Character</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                    Click <strong>Import/Export Build</strong> → sign in with your PoE/Steam account → import your Exile.
                  </span>
                </div>
                <div className="stat-tile">
                  <span className="badge badge-gold" style={{ alignSelf: 'flex-start' }}>3. Share Link</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                    Click <strong>Generate</strong> → <strong>Share (pobb.in)</strong> or <strong>Copy</strong> the raw code.
                  </span>
                </div>
                <div className="stat-tile">
                  <span className="badge badge-teal" style={{ alignSelf: 'flex-start' }}>4. Paste Here</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                    We auto-import your <strong>Level, Stats, Resistances, Skill Gems &amp; Equipped Gear</strong>!
                  </span>
                </div>
              </div>

              <label className="field-label">
                Paste https://pobb.in/... Share Link OR Raw PoB2 Export Code
                <textarea
                  className="ark-textarea"
                  rows={3}
                  required
                  placeholder="https://pobb.in/AbCdEf123456   OR   eNrtW1tv2zYQf..."
                  value={pobCode}
                  onChange={(e) => setPobCode(e.target.value)}
                />
              </label>

              <label className="field-label" style={{ maxWidth: 360 }}>
                Character Name Override (optional)
                <input
                  type="text"
                  className="ark-input"
                  maxLength={40}
                  placeholder="Leave blank to use PoB2 character name"
                  value={pobName}
                  onChange={(e) => setPobName(e.target.value)}
                />
              </label>

              <div className="filter-row">
                <button
                  type="submit"
                  className="btn btn-gold"
                  style={{ padding: '11px 22px' }}
                  disabled={busy || !pobCode.trim()}
                >
                  <Download size={16} /> {busy ? 'Decoding Your Exile...' : 'Import My Real Character'}
                </button>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  You can re-sync anytime as you level up without losing quest progress.
                </span>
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
                style={{ alignSelf: 'flex-start', padding: '11px 20px' }}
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
