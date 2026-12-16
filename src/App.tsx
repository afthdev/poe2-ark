import { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  Download,
  Flame,
  MapPin,
  RotateCcw,
  Shield,
  Swords,
  Users,
} from 'lucide-react';
import { BuildForge } from './components/BuildForge';
import { CampaignWalkthrough } from './components/CampaignWalkthrough';
import { CharacterVault } from './components/CharacterVault';
import { CompassDashboard } from './components/CompassDashboard';
import { ExileEntryHub } from './components/ExileEntryHub';
import { MechanicsCodex } from './components/MechanicsCodex';
import { PatchChronicles } from './components/PatchChronicles';
import { ClassCrest } from './components/PoEVisuals';
import {
  createCharacter,
  deleteCharacter,
  fetchSession,
  importPobCharacter,
  resetWorkspaceSession,
  startWorkspaceSession,
  updateCharacter,
} from './services/api';
import type { AppMeta, AppTab, CharacterProfile, WorkspaceUser } from './types/poe2';

const DEFAULT_META: AppMeta = {
  latestPatch: '1.0.0c',
  league: 'Conquerors of Wraeclast (1.0)',
  importMode: 'pob2',
};

const NAV_ITEMS: Array<{ id: AppTab; label: string; icon: typeof Compass }> = [
  { id: 'compass', label: 'Exile’s Compass', icon: Compass },
  { id: 'campaign', label: 'Acts 1–6 Walkthrough', icon: MapPin },
  { id: 'builds', label: 'Build & Skill Forge', icon: Swords },
  { id: 'codex', label: 'Mechanics Codex', icon: BookOpen },
  { id: 'patches', label: 'Patch Chronicles', icon: Flame },
  { id: 'vault', label: 'My Roster & PoB2', icon: Users },
];

export function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<WorkspaceUser | null>(null);
  const [meta, setMeta] = useState<AppMeta>(DEFAULT_META);
  const [characters, setCharacters] = useState<CharacterProfile[]>([]);
  const [activeCharacterId, setActiveCharacterId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('compass');
  const [selectedAct, setSelectedAct] = useState<number>(1);
  const [focusedQuestId, setFocusedQuestId] = useState<string | null>(null);
  const [bootError, setBootError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);

  function showToast(text: string, isError = false) {
    setToast({ text, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  }

  useEffect(() => {
    fetchSession()
      .then((res) => {
        setMeta(res.meta || DEFAULT_META);
        if (res.active && res.user && res.characters) {
          setUser(res.user);
          setCharacters(res.characters);
          const activeId = res.user.activeCharacterId ?? res.characters[0]?.id ?? null;
          setActiveCharacterId(activeId);
          const activeChar = res.characters.find((c) => c.id === activeId) ?? res.characters[0];
          if (activeChar) setSelectedAct(activeChar.currentAct);
        }
      })
      .catch(() => {
        setBootError(
          'Could not reach the PoE2-ark backend. If running locally, make sure `npm run backend` is started.',
        );
      })
      .finally(() => setBooting(false));
  }, []);

  const activeCharacter =
    characters.find((c) => c.id === activeCharacterId) ?? characters[0] ?? null;

  async function handleStartDemo() {
    const res = await startWorkspaceSession('demo');
    setMeta(res.meta || DEFAULT_META);
    if (res.user && res.characters) {
      setUser(res.user);
      setCharacters(res.characters);
      const activeId = res.user.activeCharacterId ?? res.characters[0]?.id ?? null;
      setActiveCharacterId(activeId);
      const char = res.characters.find((c) => c.id === activeId) ?? res.characters[0];
      if (char) setSelectedAct(char.currentAct);
      showToast('Loaded sample Exiles. Import your own PoB2 code anytime!');
    }
  }

  async function handleResetWorkspace() {
    await resetWorkspaceSession();
    setUser(null);
    setCharacters([]);
    setActiveCharacterId(null);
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
      if (res.user) setUser(res.user);
      setCharacters(res.characters);
      setActiveCharacterId(res.activeCharacterId);
      setSelectedAct(payload.currentAct);
      showToast(`Created ${payload.name} and set as active Exile.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not create character.';
      showToast(message, true);
      throw err;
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

  async function handleImportPob(
    code: string,
    options?: { name?: string; characterId?: string },
  ) {
    try {
      const res = await importPobCharacter(code, options);
      if (res.user) setUser(res.user);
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
          <p className="card-subtitle">Loading your Exile roster</p>
        </div>
      </main>
    );
  }

  if (!activeCharacter) {
    return (
      <ExileEntryHub
        meta={meta}
        initialError={bootError}
        onImportPob={handleImportPob}
        onCreateCharacter={handleCreateCharacter}
        onStartDemo={handleStartDemo}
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
            <div className="ark-brand-sub">Patch {meta.latestPatch} Grimoire</div>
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
                  <span className="ark-nav-badge">{meta.latestPatch}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-row">
            <span>{user?.displayName || 'My Exile Grimoire'}</span>
            <span className="badge badge-teal">{activeCharacter.source.toUpperCase()}</span>
          </div>
          <button type="button" className="btn btn-sm" onClick={handleResetWorkspace}>
            <RotateCcw size={14} /> Import New / Reset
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
            <span className="badge badge-spirit">{meta.league}</span>
            <button
              type="button"
              className="btn btn-sm btn-gold"
              onClick={() => handleNavigate('vault')}
            >
              <Download size={13} /> Sync PoB2 Code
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
              meta={meta}
              characters={characters}
              activeCharacter={activeCharacter}
              onSelectCharacter={handleSelectCharacter}
              onCreateCharacter={handleCreateCharacter}
              onUpdateCharacter={handleUpdateById}
              onDeleteCharacter={handleDeleteCharacter}
              onImportPob={handleImportPob}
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
