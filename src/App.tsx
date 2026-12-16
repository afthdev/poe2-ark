import { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  Flame,
  LogOut,
  MapPin,
  Shield,
  Swords,
  Users,
} from 'lucide-react';
import { AuthGate } from './components/AuthGate';
import { BuildForge } from './components/BuildForge';
import { CampaignWalkthrough } from './components/CampaignWalkthrough';
import { CharacterVault } from './components/CharacterVault';
import { CompassDashboard } from './components/CompassDashboard';
import { ExileOnboarding } from './components/ExileOnboarding';
import { MechanicsCodex } from './components/MechanicsCodex';
import { PatchChronicles } from './components/PatchChronicles';
import { ClassCrest } from './components/PoEVisuals';
import {
  createCharacter,
  deleteCharacter,
  fetchSession,
  importPobCharacter,
  logoutSession,
  startDemoSession,
  syncGggCharacters,
  updateCharacter,
} from './services/api';
import type { AppTab, CharacterProfile, ProviderStatus, SafeUser } from './types/poe2';

const DEFAULT_PROVIDERS: ProviderStatus = {
  steamOpenIdEnabled: true,
  steamWebApiConfigured: false,
  gggOAuthConfigured: false,
  latestPatch: '1.0.0c',
  league: 'Conquerors of Wraeclast (1.0)',
};

const NAV_ITEMS: Array<{ id: AppTab; label: string; icon: typeof Compass }> = [
  { id: 'compass', label: 'Exile’s Compass', icon: Compass },
  { id: 'campaign', label: 'Acts 1–6 Walkthrough', icon: MapPin },
  { id: 'builds', label: 'Build & Skill Forge', icon: Swords },
  { id: 'codex', label: 'Mechanics Codex', icon: BookOpen },
  { id: 'patches', label: 'Patch Chronicles', icon: Flame },
  { id: 'vault', label: 'Steam & Roster', icon: Users },
];

export function App() {
  const [booting, setBooting] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [user, setUser] = useState<SafeUser | null>(null);
  const [providers, setProviders] = useState<ProviderStatus>(DEFAULT_PROVIDERS);
  const [characters, setCharacters] = useState<CharacterProfile[]>([]);
  const [activeCharacterId, setActiveCharacterId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('compass');
  const [selectedAct, setSelectedAct] = useState<number>(1);
  const [focusedQuestId, setFocusedQuestId] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);

  function showToast(text: string, isError = false) {
    setToast({ text, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errParam = params.get('authError');
    const connectedParam = params.get('connected');
    if (errParam) {
      const errorMessages: Record<string, string> = {
        ggg_not_configured:
          'GGG OAuth credentials are not configured yet in backend/.env. Use Instant Demo or Steam OpenID.',
        steam_verification_failed: 'Steam OpenID verification failed. Please try signing in again.',
        invalid_steam_state: 'Steam login session expired. Please try again.',
        invalid_ggg_state: 'PoE OAuth session expired. Please try again.',
        ggg_token_failed: 'Could not complete GGG token exchange.',
      };
      setAuthError(errorMessages[errParam] || 'Authentication could not be completed.');
      window.history.replaceState({}, '', window.location.pathname);
    } else if (connectedParam) {
      showToast(`Connected ${connectedParam.toUpperCase()} account successfully.`);
      window.history.replaceState({}, '', window.location.pathname);
    }

    fetchSession()
      .then((res) => {
        setProviders(res.providers || DEFAULT_PROVIDERS);
        if (res.authenticated && res.user && res.characters) {
          setUser(res.user);
          setCharacters(res.characters);
          const activeId = res.user.activeCharacterId ?? res.characters[0]?.id ?? null;
          setActiveCharacterId(activeId);
          const activeChar = res.characters.find((c) => c.id === activeId) ?? res.characters[0];
          if (activeChar) setSelectedAct(activeChar.currentAct);
        }
      })
      .catch(() => {
        setAuthError(
          'Could not reach the PoE2-ark backend (127.0.0.1:4178). Make sure `npm run backend` is running.',
        );
      })
      .finally(() => setBooting(false));
  }, []);

  const activeCharacter =
    characters.find((c) => c.id === activeCharacterId) ?? characters[0] ?? null;

  async function handleStartDemo() {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await startDemoSession();
      setProviders(res.providers || DEFAULT_PROVIDERS);
      if (res.user && res.characters) {
        setUser(res.user);
        setCharacters(res.characters);
        const activeId = res.user.activeCharacterId ?? res.characters[0]?.id ?? null;
        setActiveCharacterId(activeId);
        const char = res.characters.find((c) => c.id === activeId) ?? res.characters[0];
        if (char) setSelectedAct(char.currentAct);
        showToast('Welcome to PoE2-ark! Signed in with Demo Exiles.');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to start session.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogout() {
    await logoutSession();
    setUser(null);
    setCharacters([]);
    setActiveCharacterId(null);
    // Clear client state cleanly via redirect
    window.location.href = '/';
  }

  async function handleSelectCharacter(charId: string) {
    try {
      const res = await updateCharacter(charId, { setActive: true });
      setCharacters(res.characters);
      setActiveCharacterId(res.activeCharacterId);
      const next = res.characters.find((c) => c.id === res.activeCharacterId);
      if (next) {
        setSelectedAct(next.currentAct);
        showToast(`Switched active Exile to ${next.name}`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not switch character.', true);
    }
  }

  async function handleUpdateActive(patch: Partial<CharacterProfile>) {
    if (!activeCharacter) return;
    await handleUpdateById(activeCharacter.id, patch);
  }

  async function handleUpdateById(charId: string, patch: Partial<CharacterProfile>) {
    try {
      const res = await updateCharacter(charId, patch);
      setCharacters(res.characters);
      setActiveCharacterId(res.activeCharacterId);
      showToast('Character progress saved.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save character changes.', true);
    }
  }

  async function handleToggleQuest(questId: string) {
    if (!activeCharacter) return;
    const exists = activeCharacter.completedQuests.includes(questId);
    const nextQuests = exists
      ? activeCharacter.completedQuests.filter((id) => id !== questId)
      : [...activeCharacter.completedQuests, questId];
    await handleUpdateActive({ completedQuests: nextQuests });
  }

  async function handleCreateCharacter(
    payload: Omit<CharacterProfile, 'id' | 'source' | 'updatedAt'>,
  ) {
    try {
      const res = await createCharacter(payload);
      setCharacters(res.characters);
      setActiveCharacterId(res.activeCharacterId);
      setSelectedAct(payload.currentAct);
      showToast(`Created ${payload.name} and set as active Exile.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not create character.', true);
    }
  }

  async function handleDeleteCharacter(charId: string) {
    try {
      const res = await deleteCharacter(charId);
      setCharacters(res.characters);
      setActiveCharacterId(res.activeCharacterId);
      showToast('Character removed from roster.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete character.', true);
    }
  }

  async function handleSyncGgg() {
    try {
      const res = await syncGggCharacters();
      setCharacters(res.characters);
      setActiveCharacterId(res.activeCharacterId);
      showToast(`Synced ${res.syncedCount} PoE 2 characters from Grinding Gear Games.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'GGG sync failed.', true);
    }
  }

  async function handleImportPob(
    code: string,
    options?: { name?: string; characterId?: string },
  ) {
    try {
      const res = await importPobCharacter(code, options);
      setCharacters(res.characters);
      setActiveCharacterId(res.activeCharacterId);
      const imported = res.character;
      if (imported) {
        setSelectedAct(imported.currentAct);
        showToast(
          options?.characterId
            ? `Updated ${imported.name} (Lv ${imported.level} ${imported.className}) from PoB2!`
            : `Imported ${imported.name} (Lv ${imported.level} ${imported.className}) from PoB2!`,
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'PoB2 import failed.';
      showToast(message, true);
      throw err;
    }
  }

  function handleNavigate(tab: AppTab, opts?: { act?: number; questId?: string }) {
    setActiveTab(tab);
    if (opts?.act) setSelectedAct(opts.act);
    setFocusedQuestId(opts?.questId ?? null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (booting) {
    return (
      <main className="auth-gate">
        <div className="grimoire-card" style={{ textAlign: 'center', minWidth: 280 }}>
          <h2 className="card-title" style={{ justifyContent: 'center' }}>
            Opening PoE2-ark Grimoire...
          </h2>
          <p className="card-subtitle">Verifying your Exile session</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <AuthGate
        providers={providers}
        loading={authBusy}
        authError={authError}
        onStartDemo={handleStartDemo}
      />
    );
  }

  if (!activeCharacter) {
    return (
      <ExileOnboarding
        user={user}
        providers={providers}
        onCreateCharacter={handleCreateCharacter}
        onImportPob={handleImportPob}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="ark-shell">
      {/* Desktop Sidebar */}
      <aside className="ark-sidebar" aria-label="Primary Navigation">
        <div className="ark-brand">
          <div className="ark-brand-crest">
            <Shield size={21} />
          </div>
          <div>
            <div className="ark-brand-title">PoE2-ark</div>
            <div className="ark-brand-sub">Patch {providers.latestPatch} Grimoire</div>
          </div>
        </div>

        <div className="sidebar-char-card">
          <div className="sidebar-char-top">
            <ClassCrest className={activeCharacter.className} size={42} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <span className="sidebar-char-name">{activeCharacter.name}</span>
                <span className="badge badge-gold">Lv {activeCharacter.level}</span>
              </div>
              <div className="sidebar-char-meta">
                {activeCharacter.className}
                {activeCharacter.ascendancy !== 'None' ? ` · ${activeCharacter.ascendancy}` : ''} ·{' '}
                {activeCharacter.currentAct === 7 ? 'Endgame' : `Act ${activeCharacter.currentAct}`}
              </div>
            </div>
          </div>
          <select
            aria-label="Switch active character"
            className="sidebar-char-select"
            value={activeCharacter.id}
            onChange={(e) => handleSelectCharacter(e.target.value)}
          >
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} (Lv {c.level} {c.className})
              </option>
            ))}
          </select>
        </div>

        <nav className="ark-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`ark-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleNavigate(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.id === 'patches' && (
                  <span className="ark-nav-badge">{providers.latestPatch}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              {user.avatarUrl && (
                <img
                  src={user.avatarUrl}
                  alt={user.displayName}
                  style={{ width: 24, height: 24, borderRadius: 6, objectFit: 'cover' }}
                />
              )}
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.displayName}
              </span>
            </div>
            <span className="badge badge-teal">{user.authProvider.toUpperCase()}</span>
          </div>
          <button type="button" className="btn btn-sm" onClick={handleLogout}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="ark-main">
        <header className="ark-topbar">
          <div className="topbar-left">
            <span className="badge badge-gold">
              Active Exile: {activeCharacter.name} (Lv {activeCharacter.level} {activeCharacter.className})
            </span>
            <span className="badge">
              Fire {activeCharacter.stats.fireRes}% · Cold {activeCharacter.stats.coldRes}% · Light{' '}
              {activeCharacter.stats.lightningRes}%
            </span>
          </div>
          <div className="topbar-right">
            <span className="badge badge-spirit">{providers.league}</span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => handleNavigate('vault')}
            >
              {user.linkedProviders.steam.connected ? 'Steam Linked ✓' : 'Link Steam / GGG'}
            </button>
          </div>
        </header>

        {/* Mobile Navigation Strip */}
        <nav className="mobile-nav" aria-label="Mobile Navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`pill-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => handleNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <main className="ark-content">
          {activeTab === 'compass' && (
            <CompassDashboard
              character={activeCharacter}
              onNavigate={handleNavigate}
              onQuickUpdate={handleUpdateActive}
              onSyncPob={handleImportPob}
            />
          )}

          {activeTab === 'campaign' && (
            <CampaignWalkthrough
              character={activeCharacter}
              selectedAct={selectedAct}
              focusedQuestId={focusedQuestId}
              onSelectAct={(act) => {
                setSelectedAct(act);
                setFocusedQuestId(null);
              }}
              onToggleQuest={handleToggleQuest}
              onSetCurrentAct={async (act) => {
                await handleUpdateActive({ currentAct: act });
              }}
            />
          )}

          {activeTab === 'builds' && (
            <BuildForge
              character={activeCharacter}
              onAdoptBuild={async (buildId) => {
                await handleUpdateActive({ targetBuildId: buildId });
              }}
            />
          )}

          {activeTab === 'codex' && <MechanicsCodex />}

          {activeTab === 'patches' && <PatchChronicles character={activeCharacter} />}

          {activeTab === 'vault' && (
            <CharacterVault
              user={user}
              providers={providers}
              characters={characters}
              activeCharacter={activeCharacter}
              onSelectCharacter={handleSelectCharacter}
              onCreateCharacter={handleCreateCharacter}
              onUpdateCharacter={handleUpdateById}
              onDeleteCharacter={handleDeleteCharacter}
              onImportPob={handleImportPob}
              onSyncGgg={handleSyncGgg}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className={`ark-toast ${toast.isError ? 'error' : ''}`} role="status">
          {toast.text}
        </div>
      )}
    </div>
  );
}

export default App;
