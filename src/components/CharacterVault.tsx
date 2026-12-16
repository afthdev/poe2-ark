import { useState } from 'react';
import {
  CheckCircle2,
  Link2,
  Plus,
  RefreshCw,
  Save,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { POE2_CLASSES, getAscendanciesForClass } from '../data/classes';
import { BUILD_GUIDES } from '../data/builds';
import type {
  AscendancyName,
  CharacterProfile,
  PoeClassName,
  ProviderStatus,
  SafeUser,
} from '../types/poe2';

interface CharacterVaultProps {
  user: SafeUser;
  providers: ProviderStatus;
  characters: CharacterProfile[];
  activeCharacter: CharacterProfile;
  onSelectCharacter: (characterId: string) => Promise<void>;
  onCreateCharacter: (
    payload: Omit<CharacterProfile, 'id' | 'source' | 'updatedAt'>,
  ) => Promise<void>;
  onUpdateCharacter: (characterId: string, patch: Partial<CharacterProfile>) => Promise<void>;
  onDeleteCharacter: (characterId: string) => Promise<void>;
  onSyncGgg: () => Promise<void>;
}

export function CharacterVault({
  user,
  providers,
  characters,
  activeCharacter,
  onSelectCharacter,
  onCreateCharacter,
  onUpdateCharacter,
  onDeleteCharacter,
  onSyncGgg,
}: CharacterVaultProps) {
  // New character form state
  const [newName, setNewName] = useState('');
  const [newClass, setNewClass] = useState<PoeClassName>('Duelist');
  const [newAsc, setNewAsc] = useState<AscendancyName>('None');
  const [newLevel, setNewLevel] = useState(1);
  const [newAct, setNewAct] = useState(1);
  const [creating, setCreating] = useState(false);

  // Edit active character stats form state
  const [editId, setEditId] = useState(activeCharacter.id);
  const [editLevel, setEditLevel] = useState(activeCharacter.level);
  const [editAct, setEditAct] = useState(activeCharacter.currentAct);
  const [editAsc, setEditAsc] = useState<AscendancyName>(activeCharacter.ascendancy);
  const [editLife, setEditLife] = useState(activeCharacter.stats.life);
  const [editEs, setEditEs] = useState(activeCharacter.stats.energyShield);
  const [editSpirit, setEditSpirit] = useState(activeCharacter.stats.spirit);
  const [editFire, setEditFire] = useState(activeCharacter.stats.fireRes);
  const [editCold, setEditCold] = useState(activeCharacter.stats.coldRes);
  const [editLight, setEditLight] = useState(activeCharacter.stats.lightningRes);
  const [editChaos, setEditChaos] = useState(activeCharacter.stats.chaosRes);
  const [editNotes, setEditNotes] = useState(activeCharacter.notes);
  const [savingEdit, setSavingEdit] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<CharacterProfile | null>(null);

  // Sync local editor fields when user switches active character
  if (editId !== activeCharacter.id) {
    setEditId(activeCharacter.id);
    setEditLevel(activeCharacter.level);
    setEditAct(activeCharacter.currentAct);
    setEditAsc(activeCharacter.ascendancy);
    setEditLife(activeCharacter.stats.life);
    setEditEs(activeCharacter.stats.energyShield);
    setEditSpirit(activeCharacter.stats.spirit);
    setEditFire(activeCharacter.stats.fireRes);
    setEditCold(activeCharacter.stats.coldRes);
    setEditLight(activeCharacter.stats.lightningRes);
    setEditChaos(activeCharacter.stats.chaosRes);
    setEditNotes(activeCharacter.notes);
  }

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newName.trim().length < 2) return;
    setCreating(true);
    try {
      const matchingBuild = BUILD_GUIDES.find((b) => b.className === newClass)?.id ?? null;
      await onCreateCharacter({
        name: newName.trim(),
        className: newClass,
        ascendancy: newAsc,
        level: newLevel,
        currentAct: newAct,
        league: providers.league,
        targetBuildId: matchingBuild,
        stats: {
          life: Math.max(90, 50 + newLevel * 22),
          energyShield: 0,
          spirit: newAct >= 5 ? 100 : newAct >= 3 ? 60 : 30,
          fireRes: 25,
          coldRes: 25,
          lightningRes: 25,
          chaosRes: 0,
        },
        completedQuests: [],
        notes: '',
      });
      setNewName('');
      setNewLevel(1);
      setNewAct(1);
      setNewAsc('None');
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveStats(e: React.FormEvent) {
    e.preventDefault();
    setSavingEdit(true);
    try {
      await onUpdateCharacter(activeCharacter.id, {
        level: editLevel,
        currentAct: editAct,
        ascendancy: editAsc,
        stats: {
          life: editLife,
          energyShield: editEs,
          spirit: editSpirit,
          fireRes: editFire,
          coldRes: editCold,
          lightningRes: editLight,
          chaosRes: editChaos,
        },
        notes: editNotes,
      });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleSyncGgg() {
    setSyncing(true);
    try {
      await onSyncGgg();
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Account Connections: Steam OpenID & GGG OAuth 2.1 */}
      <section className="grimoire-card highlight">
        <div className="card-header">
          <div>
            <h1 className="card-title">
              <Link2 size={20} /> Account Connections &amp; Character Sync
            </h1>
            <p className="card-subtitle">
              Signed in as <strong>{user.displayName}</strong> ({user.authProvider.toUpperCase()} session).
              Connect Steam OpenID and Grinding Gear Games OAuth 2.1 through the secure local BFF.
            </p>
          </div>
          <span className="badge badge-teal">
            <Shield size={12} /> HttpOnly Cookie + CSRF Active
          </span>
        </div>

        <div className="grid-2">
          <div className="stat-tile" style={{ gap: 10 }}>
            <div className="filter-row" style={{ justifyContent: 'space-between' }}>
              <span className="stat-label">Steam OpenID 2.0</span>
              <span
                className={`badge ${user.linkedProviders.steam.connected ? 'badge-teal' : 'badge-amber'}`}
              >
                {user.linkedProviders.steam.connected ? 'Connected' : 'Ready to Link'}
              </span>
            </div>
            {user.linkedProviders.steam.connected ? (
              <div style={{ fontSize: '0.86rem' }}>
                Linked Persona: <strong>{user.linkedProviders.steam.personaName}</strong> (ID:{' '}
                <code>{user.linkedProviders.steam.steamIdMasked}</code>)
              </div>
            ) : (
              <p style={{ fontSize: '0.83rem', color: 'var(--text-parchment)' }}>
                Sign in with your Steam account via OpenID 2.0. Set optional <code>STEAM_API_KEY</code> in{' '}
                <code>backend/.env</code> to also display your Steam avatar and persona name.
              </p>
            )}
            <a className="btn btn-steam btn-sm" href="/api/auth/steam/start">
              {user.linkedProviders.steam.connected ? 'Reconnect Steam Account' : 'Sign in / Link Steam OpenID'}
            </a>
          </div>

          <div className="stat-tile" style={{ gap: 10 }}>
            <div className="filter-row" style={{ justifyContent: 'space-between' }}>
              <span className="stat-label">Grinding Gear Games (PoE 2 OAuth 2.1)</span>
              <span
                className={`badge ${
                  user.linkedProviders.ggg.connected
                    ? 'badge-teal'
                    : providers.gggOAuthConfigured
                      ? 'badge-gold'
                      : 'badge-amber'
                }`}
              >
                {user.linkedProviders.ggg.connected
                  ? 'Synced'
                  : providers.gggOAuthConfigured
                    ? 'Configured'
                    : 'Needs Env Keys'}
              </span>
            </div>
            {user.linkedProviders.ggg.connected ? (
              <div style={{ fontSize: '0.86rem' }}>
                Linked PoE Account: <strong>{user.linkedProviders.ggg.accountName}</strong> (Realm:{' '}
                <code>{user.linkedProviders.ggg.realm}</code>)
              </div>
            ) : (
              <p style={{ fontSize: '0.83rem', color: 'var(--text-parchment)' }}>
                Pulls your live PoE 2 characters, level, class, and league directly from{' '}
                <code>api.pathofexile.com/character/poe2</code>. Add <code>GGG_CLIENT_ID</code> &amp;{' '}
                <code>GGG_CLIENT_SECRET</code> in <code>backend/.env</code>.
              </p>
            )}
            <div className="filter-row">
              {providers.gggOAuthConfigured && (
                <a className="btn btn-gold btn-sm" href="/api/auth/ggg/start">
                  Connect PoE 2 OAuth
                </a>
              )}
              <button
                type="button"
                className="btn btn-sm"
                disabled={!user.linkedProviders.ggg.connected || syncing}
                onClick={handleSyncGgg}
              >
                <RefreshCw size={14} /> {syncing ? 'Syncing...' : 'Sync Live PoE 2 Characters'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Roster List */}
      <section className="grimoire-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Users size={19} /> Your Exile Roster ({characters.length})
            </h2>
            <p className="card-subtitle">
              Switching your active character immediately updates Exile’s Compass, Act pacing warnings, Build
              suggestions, and Patch alerts.
            </p>
          </div>
        </div>

        <div className="grid-3">
          {characters.map((char) => {
            const isActive = char.id === activeCharacter.id;
            return (
              <div
                key={char.id}
                className="stat-tile"
                style={{
                  borderColor: isActive ? 'var(--gold-bright)' : undefined,
                  gap: 8,
                }}
              >
                <div className="filter-row" style={{ justifyContent: 'space-between' }}>
                  <strong style={{ color: 'var(--gold-bright)', fontSize: '0.98rem' }}>
                    {char.name}
                  </strong>
                  <span className="badge">{char.source.toUpperCase()}</span>
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-parchment)' }}>
                  Lv {char.level} {char.className}
                  {char.ascendancy !== 'None' ? ` · ${char.ascendancy}` : ''}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {char.currentAct === 7 ? 'Endgame Atlas' : `Act ${char.currentAct}`} ·{' '}
                  {char.completedQuests.length} quests cleared
                </div>
                <div className="filter-row" style={{ marginTop: 'auto', justifyContent: 'space-between' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${isActive ? 'btn-gold' : ''}`}
                    disabled={isActive}
                    onClick={() => onSelectCharacter(char.id)}
                  >
                    {isActive ? (
                      <>
                        <CheckCircle2 size={14} /> Active
                      </>
                    ) : (
                      'Select Exile'
                    )}
                  </button>
                  {characters.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-crimson"
                      aria-label={`Delete ${char.name}`}
                      onClick={() => setPendingDelete(char)}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Edit Active Character Stats + Create New Exile */}
      <div className="grid-2">
        <form className="grimoire-card" onSubmit={handleSaveStats}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Update {activeCharacter.name}’s Stats</h2>
              <p className="card-subtitle">
                Keep your Resistances, Life, Spirit, and Act updated so Exile’s Compass diagnoses gaps accurately.
              </p>
            </div>
          </div>

          <div className="grid-3" style={{ marginBottom: 12 }}>
            <label className="field-label">
              Level
              <input
                type="number"
                className="ark-input"
                min={1}
                max={100}
                value={editLevel}
                onChange={(e) => setEditLevel(Number(e.target.value))}
              />
            </label>
            <label className="field-label">
              Current Act
              <select
                className="ark-select"
                value={editAct}
                onChange={(e) => setEditAct(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    Act {n}
                  </option>
                ))}
                <option value={7}>Endgame Atlas</option>
              </select>
            </label>
            <label className="field-label">
              Ascendancy
              <select
                className="ark-select"
                value={editAsc}
                onChange={(e) => setEditAsc(e.target.value as AscendancyName)}
              >
                {getAscendanciesForClass(activeCharacter.className).map((asc) => (
                  <option key={asc} value={asc}>
                    {asc}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid-3" style={{ marginBottom: 12 }}>
            <label className="field-label">
              Max Life
              <input
                type="number"
                className="ark-input"
                min={50}
                max={25000}
                value={editLife}
                onChange={(e) => setEditLife(Number(e.target.value))}
              />
            </label>
            <label className="field-label">
              Energy Shield
              <input
                type="number"
                className="ark-input"
                min={0}
                max={25000}
                value={editEs}
                onChange={(e) => setEditEs(Number(e.target.value))}
              />
            </label>
            <label className="field-label">
              Total Spirit
              <input
                type="number"
                className="ark-input"
                min={0}
                max={1000}
                value={editSpirit}
                onChange={(e) => setEditSpirit(Number(e.target.value))}
              />
            </label>
          </div>

          <div className="grid-4" style={{ marginBottom: 12 }}>
            <label className="field-label">
              Fire Res %
              <input
                type="number"
                className="ark-input"
                min={-60}
                max={90}
                value={editFire}
                onChange={(e) => setEditFire(Number(e.target.value))}
              />
            </label>
            <label className="field-label">
              Cold Res %
              <input
                type="number"
                className="ark-input"
                min={-60}
                max={90}
                value={editCold}
                onChange={(e) => setEditCold(Number(e.target.value))}
              />
            </label>
            <label className="field-label">
              Light Res %
              <input
                type="number"
                className="ark-input"
                min={-60}
                max={90}
                value={editLight}
                onChange={(e) => setEditLight(Number(e.target.value))}
              />
            </label>
            <label className="field-label">
              Chaos Res %
              <input
                type="number"
                className="ark-input"
                min={-60}
                max={90}
                value={editChaos}
                onChange={(e) => setEditChaos(Number(e.target.value))}
              />
            </label>
          </div>

          <label className="field-label" style={{ marginBottom: 14 }}>
            Personal Character Notes
            <textarea
              className="ark-textarea"
              rows={2}
              maxLength={500}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              placeholder="Track gear upgrades you're hunting for..."
            />
          </label>

          <button type="submit" className="btn btn-gold" disabled={savingEdit}>
            <Save size={15} /> {savingEdit ? 'Saving...' : 'Save Character Stats'}
          </button>
        </form>

        <form className="grimoire-card" onSubmit={handleCreateSubmit}>
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Plus size={19} /> Add New Path of Exile 2 Character
              </h2>
              <p className="card-subtitle">
                Pick any of the 10 classes (including 1.0 Shadow &amp; Duelist) and start a fresh Zero-to-Hero
                progression track.
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            <label className="field-label">
              Character Name
              <input
                type="text"
                className="ark-input"
                required
                minLength={2}
                maxLength={40}
                placeholder="e.g., IronVanguard_PoE2"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </label>

            <div className="grid-2">
              <label className="field-label">
                Class
                <select
                  className="ark-select"
                  value={newClass}
                  onChange={(e) => {
                    const cls = e.target.value as PoeClassName;
                    setNewClass(cls);
                    setNewAsc('None');
                  }}
                >
                  {POE2_CLASSES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.attributes})
                    </option>
                  ))}
                </select>
              </label>

              <label className="field-label">
                Ascendancy
                <select
                  className="ark-select"
                  value={newAsc}
                  onChange={(e) => setNewAsc(e.target.value as AscendancyName)}
                >
                  {getAscendanciesForClass(newClass).map((asc) => (
                    <option key={asc} value={asc}>
                      {asc}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid-2">
              <label className="field-label">
                Starting Level
                <input
                  type="number"
                  className="ark-input"
                  min={1}
                  max={100}
                  value={newLevel}
                  onChange={(e) => setNewLevel(Number(e.target.value))}
                />
              </label>

              <label className="field-label">
                Current Act
                <select
                  className="ark-select"
                  value={newAct}
                  onChange={(e) => setNewAct(Number(e.target.value))}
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

            <button type="submit" className="btn btn-gold" disabled={creating || newName.trim().length < 2}>
              <Plus size={15} /> {creating ? 'Creating Exile...' : 'Create & Track Character'}
            </button>
          </div>
        </form>
      </div>

      {/* Accessible In-App Delete Confirmation Modal (never uses native window.confirm) */}
      {pendingDelete && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
          <div className="modal-card">
            <h3 id="delete-modal-title" style={{ color: 'var(--crimson)' }}>
              Delete {pendingDelete.name}?
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-parchment)' }}>
              This removes <strong>{pendingDelete.name}</strong> (Lv {pendingDelete.level}{' '}
              {pendingDelete.className}) and its saved quest checklist from your PoE2-ark roster.
            </p>
            <div className="filter-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-sm" onClick={() => setPendingDelete(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-sm btn-crimson"
                onClick={async () => {
                  const id = pendingDelete.id;
                  setPendingDelete(null);
                  await onDeleteCharacter(id);
                }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
