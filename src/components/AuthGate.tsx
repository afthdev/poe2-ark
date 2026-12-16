import { BookOpen, Compass, Flame, Shield, Sparkles, Swords, UserCheck } from 'lucide-react';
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
        <section className="grimoire-card highlight">
          <div className="filter-row" style={{ marginBottom: 12 }}>
            <span className="badge badge-gold">
              <Sparkles size={13} /> Patch {providers.latestPatch} · {providers.league}
            </span>
            <span className="badge badge-teal">Zero-to-Hero Companion</span>
          </div>

          <h1 className="hero-title">PoE2-ark</h1>
          <p className="card-subtitle" style={{ fontSize: '0.98rem', marginTop: 10 }}>
            Your personalized Path of Exile 2 Grimoire. Link your Steam or Path of Exile profile to track
            your character’s exact Acts, missing permanent Spirit &amp; Passive Points, custom Skill Gem
            roadmaps, boss tactics, and 1.0 patch updates.
          </p>

          <div className="feature-list">
            <div className="feature-item">
              <Compass size={18} color="#dfb863" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Exile’s Compass:</strong> Diagnoses your resistances, level pacing, and skipped
                side quests—telling you exactly what to do next and how to achieve it.
              </span>
            </div>
            <div className="feature-item">
              <BookOpen size={18} color="#dfb863" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Complete 6-Act + Endgame Walkthrough:</strong> Every main mission, side quest,
                Ascendancy trial, and permanent reward (+24 Passives, +100 Spirit, Resistances).
              </span>
            </div>
            <div className="feature-item">
              <Swords size={18} color="#dfb863" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Build &amp; Skill Forge:</strong> Act-by-Act gem chains for all 10 PoE 2 (1.0)
                classes—including Shadow &amp; Duelist—tailored to your character.
              </span>
            </div>
            <div className="feature-item">
              <Flame size={18} color="#dfb863" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Mechanics Codex &amp; Patch Chronicles:</strong> Newbie vs. Pro toggles plus
                class-filtered 1.0 patch notes.
              </span>
            </div>
          </div>
        </section>

        <section className="grimoire-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 className="card-title">
              <Shield size={19} /> Authenticate Your Exile
            </h2>
            <p className="card-subtitle">
              All external tokens stay strictly inside the local Backend-for-Frontend (BFF) using HttpOnly
              cookies and CSRF verification.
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
            onClick={onStartDemo}
            disabled={loading}
          >
            <UserCheck size={17} />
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
              <div className="stat-label">Grinding Gear Games OAuth 2.1</div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                Ready in backend! Add <code>GGG_CLIENT_ID</code> &amp; <code>GGG_CLIENT_SECRET</code> in{' '}
                <code>backend/.env</code> to pull live PoE 2 characters automatically, or use Instant Demo /
                Manual Roster right now.
              </p>
            </div>
          )}

          <div className="stat-tile" style={{ marginTop: 'auto' }}>
            <div className="stat-label">What’s included in Demo Mode?</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
              Starts with 2 realistic 1.0 Exiles (<strong>Lv 28 Ranger Deadeye</strong> in Act 2 and{' '}
              <strong>Lv 66 Shadow Assassin</strong> in Act 6) plus full ability to create your own
              character and save quest progress on the backend.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
