import { BookOpen, Compass, Flame, Shield, Sparkles, Swords, UserCheck } from 'lucide-react';
import { LifeEsGlobe, SpiritOrbGauge } from './PoEVisuals';
import type { ProviderStatus } from '../types/poe2';

interface AuthGateProps {
  providers: ProviderStatus;
  loading: boolean;
  authError: string | null;
  onStartDemo: () => Promise<void>;
}

export function AuthGate({ providers, loading, authError, onStartDemo }: AuthGateProps) {
  return (
    <main className="auth-gate">
      <div className="auth-gate-inner">
        <section className="grimoire-card highlight" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="filter-row">
            <span className="badge badge-gold">
              <Sparkles size={13} /> Patch {providers.latestPatch} · {providers.league}
            </span>
            <span className="badge badge-teal">Zero-to-Hero Companion</span>
          </div>

          <div className="hud-row">
            <div>
              <h1 className="hero-title">PoE2-ark</h1>
              <p className="card-subtitle" style={{ fontSize: '0.96rem', marginTop: 6 }}>
                Visual Path of Exile 2 Superapp — synced to your Exile.
              </p>
            </div>
            <div className="hud-globes-group">
              <LifeEsGlobe life={2150} energyShield={620} size={86} />
              <SpiritOrbGauge spirit={100} maxSpirit={100} size={86} />
            </div>
          </div>

          <div className="feature-visual-grid">
            <div className="feature-visual-tile">
              <div className="filter-row">
                <Compass size={18} color="#dfb863" />
                <strong>Exile’s Compass</strong>
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                Live Life/Res HUD &amp; instant next-step directives.
              </span>
            </div>
            <div className="feature-visual-tile">
              <div className="filter-row">
                <BookOpen size={18} color="#4ec4b8" />
                <strong>6-Act Visual Map</strong>
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                Every main quest, side boss, 24 Passives &amp; 100 Spirit.
              </span>
            </div>
            <div className="feature-visual-tile">
              <div className="filter-row">
                <Swords size={18} color="#e85454" />
                <strong>Gem Socket Forge</strong>
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                Visual gem links &amp; gear checklists for all 10 classes.
              </span>
            </div>
            <div className="feature-visual-tile">
              <div className="filter-row">
                <Flame size={18} color="#b084f7" />
                <strong>Codex &amp; 1.0 Patches</strong>
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                Interactive survival sim, currency orbs &amp; class meta alerts.
              </span>
            </div>
          </div>

          <div className="filter-row" style={{ marginTop: 'auto' }}>
            <span className="badge">6 Acts + Endgame</span>
            <span className="badge">10 Classes · 26 Ascendancies</span>
            <span className="badge">75-Pt Atlas Tree</span>
          </div>
        </section>

        <section className="grimoire-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 className="card-title">
              <Shield size={19} /> Authenticate Your Exile
            </h2>
            <p className="card-subtitle">
              Steam OpenID &amp; GGG OAuth tokens stay server-side in our secure BFF.
            </p>
          </div>

          {authError && (
            <div className="boss-box" role="alert">
              <strong>Authentication Notice:</strong> {authError}
            </div>
          )}

          <button
            type="button"
            className="btn btn-gold"
            style={{ padding: '12px 16px', fontSize: '0.92rem' }}
            onClick={onStartDemo}
            disabled={loading}
          >
            <UserCheck size={18} />
            {loading ? 'Opening the Grimoire...' : 'Enter Instantly (Demo Exiles + Full Sync)'}
          </button>

          <a className="btn btn-steam" href="/api/auth/steam/start">
            Sign in with Steam OpenID
          </a>

          {providers.gggOAuthConfigured ? (
            <a className="btn" href="/api/auth/ggg/start">
              Connect Grinding Gear Games (PoE 2 OAuth)
            </a>
          ) : (
            <div className="stat-tile">
              <span className="stat-label">GGG PoE 2 OAuth 2.1</span>
              <span style={{ fontSize: '0.79rem', color: 'var(--text-parchment)' }}>
                Ready in backend — add <code>GGG_CLIENT_ID</code> &amp; <code>GGG_CLIENT_SECRET</code> to
                sync live characters automatically.
              </span>
            </div>
          )}

          <div className="stat-tile" style={{ marginTop: 'auto' }}>
            <span className="stat-label">Included Demo Roster</span>
            <div className="filter-row">
              <span className="badge badge-gold">Lv 28 Ranger · Deadeye (Act 2)</span>
              <span className="badge badge-spirit">Lv 66 Shadow · Assassin (Act 6)</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
