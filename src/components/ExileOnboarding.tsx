import { useState } from 'react';
import { Download, LogOut, Plus, Shield, Sparkles } from 'lucide-react';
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
  onImportPob: (code: string, name?: string) => Promise<void>;
  onLogout: () => Promise<void>;
}

export function ExileOnboarding({
  user,
  providers,
  onCreateCharacter,
  onImportPob,
  onLogout,
}: ExileOnboardingProps) {
  const [mode, setMode] = useState<'create' | 'pob'>('create');

  // Create form
  const [name, setName] = useState('');
  const [className, setClassName] = useState<PoeClassName>('Ranger');
  const [ascendancy, setAscendancy] = useState<AscendancyName>('None');
  const [level, setLevel] = useState(1);
  const [currentAct, setCurrentAct] = useState(1);
  const [fireRes, setFireRes] = useState(25);
  const [coldRes, setColdRes] = useState(25);
  const [lightningRes, setLightningRes] = useState(25);

  // PoB2 import form
  const [pobCode, setPobCode] = useState('');
  const [pobName, setPobName] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    if (!pobCode.trim()) {
      setError('Paste your Path of Building 2 export code first.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onImportPob(pobCode.trim(), pobName.trim() || undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not import PoB2 code.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-gate" style={{ padding: '26px 18px' }}>
      <div style={{ maxWidth: 980, width: '100%', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Authenticated Steam / GGG Welcome Banner */}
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
                    Welcome, {user.displayName} — Add Your Real PoE 2 Exile
                  </h1>
                  <p className="card-subtitle">
                    Steam links your account identity, while PoE 2 character data lives on GGG’s servers.
                    Set up your actual character below (or import from Path of Building 2) — everything saves
                    to your account.
                  </p>
                </div>
              </div>

              <button type="button" className="btn btn-sm" onClick={onLogout}>
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </div>
        </section>

        {/* Mode Switcher */}
        <section className="grimoire-card highlight">
          <div className="filter-row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
            <div className="filter-row">
              <button
                type="button"
                className={`pill-btn ${mode === 'create' ? 'active' : ''}`}
                onClick={() => {
                  setMode('create');
                  setError(null);
                }}
              >
                <Plus size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
                10-Second Visual Character Setup
              </button>
              <button
                type="button"
                className={`pill-btn ${mode === 'pob' ? 'active' : ''}`}
                onClick={() => {
                  setMode('pob');
                  setError(null);
                }}
              >
                <Download size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
                Import from Path of Building 2 (PoB2)
              </button>
            </div>

            {providers.gggOAuthConfigured && (
              <a className="btn btn-sm btn-gold" href="/api/auth/ggg/start">
                <Sparkles size={14} /> Link Live GGG PoE 2 Account
              </a>
            )}
          </div>

          {error && (
            <div className="boss-box" role="alert" style={{ marginBottom: 14 }}>
              <strong>Setup Error:</strong> {error}
            </div>
          )}

          {mode === 'create' ? (
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <span className="stat-label" style={{ display: 'block', marginBottom: 8 }}>
                  1. Pick Your Path of Exile 2 Class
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
                  <input
                    type="range"
                    min={-60}
                    max={90}
                    value={fireRes}
                    onChange={(e) => setFireRes(Number(e.target.value))}
                  />
                </label>
                <label className="field-label">
                  Cold Res: {coldRes}%
                  <input
                    type="range"
                    min={-60}
                    max={90}
                    value={coldRes}
                    onChange={(e) => setColdRes(Number(e.target.value))}
                  />
                </label>
                <label className="field-label">
                  Lightning Res: {lightningRes}%
                  <input
                    type="range"
                    min={-60}
                    max={90}
                    value={lightningRes}
                    onChange={(e) => setLightningRes(Number(e.target.value))}
                  />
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
          ) : (
            <form onSubmit={handleImport} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="grid-3">
                <div className="stat-tile">
                  <span className="badge badge-gold" style={{ alignSelf: 'flex-start' }}>Step 1</span>
                  <span style={{ fontSize: '0.82rem' }}>
                    Open <strong>Path of Building 2</strong> and import your character via GGG login.
                  </span>
                </div>
                <div className="stat-tile">
                  <span className="badge badge-gold" style={{ alignSelf: 'flex-start' }}>Step 2</span>
                  <span style={{ fontSize: '0.82rem' }}>
                    Click <strong>Import/Export Build → Generate → Copy</strong>.
                  </span>
                </div>
                <div className="stat-tile">
                  <span className="badge badge-gold" style={{ alignSelf: 'flex-start' }}>Step 3</span>
                  <span style={{ fontSize: '0.82rem' }}>
                    Paste the export code below to auto-fill Class, Level, Life, ES, Spirit &amp; Resistances!
                  </span>
                </div>
              </div>

              <label className="field-label">
                Character Name (optional — overrides default imported name)
                <input
                  type="text"
                  className="ark-input"
                  maxLength={40}
                  placeholder="e.g., MyRealExile"
                  value={pobName}
                  onChange={(e) => setPobName(e.target.value)}
                />
              </label>

              <label className="field-label">
                Path of Building 2 Export Code
                <textarea
                  className="ark-textarea"
                  rows={4}
                  required
                  placeholder="eNrtW1tv2zYQf..."
                  value={pobCode}
                  onChange={(e) => setPobCode(e.target.value)}
                />
              </label>

              <button
                type="submit"
                className="btn btn-gold"
                style={{ alignSelf: 'flex-start', padding: '11px 20px' }}
                disabled={busy || !pobCode.trim()}
              >
                <Download size={16} /> {busy ? 'Importing PoB2 Exile...' : 'Import Character from PoB2'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
