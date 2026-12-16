import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Plus,
  Save,
  Trash2,
  Users,
} from 'lucide-react';
import { AttributeTriBar, ClassCrest, ElementalResMatrix, LifeEsGlobe } from './PoEVisuals';
import { POE2_CLASSES, getAscendanciesForClass } from '../data/classes';
import { BUILD_GUIDES } from '../data/builds';
import type {
  AppMeta,
  AscendancyName,
  CharacterProfile,
  PoeClassName,
} from '../types/poe2';

interface CharacterVaultProps {
  meta: AppMeta;
  characters: CharacterProfile[];
  activeCharacter: CharacterProfile;
  onSelectCharacter: (characterId: string) => Promise<void>;
  onCreateCharacter: (
    payload: Omit<CharacterProfile, 'id' | 'source' | 'updatedAt'>,
  ) => Promise<void>;
  onUpdateCharacter: (characterId: string, patch: Partial<CharacterProfile>) => Promise<void>;
  onDeleteCharacter: (characterId: string) => Promise<void>;
  onImportPob: (code: string, options?: { name?: string; characterId?: string }) => Promise<void>;
}

export function CharacterVault({
  meta,
  characters,
  activeCharacter,
  onSelectCharacter,
  onCreateCharacter,
  onUpdateCharacter,
  onDeleteCharacter,
  onImportPob,
}: CharacterVaultProps) {
  const [newName, setNewName] = useState('');
  const [newClass, setNewClass] = useState<PoeClassName>('Duelist');
  const [newAsc, setNewAsc] = useState<AscendancyName>('None');
  const [newLevel, setNewLevel] = useState(1);
  const [newAct, setNewAct] = useState(1);
  const [creating, setCreating] = useState(false);

  const [pobCode, setPobCode] = useState('');
  const [pobName, setPobName] = useState('');
  const [pobUpdateExisting, setPobUpdateExisting] = useState(true);
  const [importingPob, setImportingPob] = useState(false);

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
  const [pendingDelete, setPendingDelete] = useState<CharacterProfile | null>(null);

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
        league: meta.league,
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Primary PoB2 / poe.ninja Sync Card */}
      <form
        className="grimoire-card highlight"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!pobCode.trim()) return;
          setImportingPob(true);
          try {
            await onImportPob(pobCode.trim(), {
              name: pobName.trim() || undefined,
              characterId: pobUpdateExisting ? activeCharacter.id : undefined,
            });
            setPobCode('');
            setPobName('');
          } finally {
            setImportingPob(false);
          }
        }}
      >
        <div className="card-header">
          <div>
            <h1 className="card-title">
              <Download size={20} /> Sync Your Real Character via poe.ninja / PoB2
            </h1>
            <p className="card-subtitle">
              Grab your PoB2 code from{' '}
              <a href="https://poe.ninja/poe2" target="_blank" rel="noreferrer">
                poe.ninja/poe2 <ExternalLink size={12} style={{ verticalAlign: '-1px' }} />
              </a>{' '}
              (Character Profile → <strong>Copy PoB Code</strong>) or paste a{' '}
              <code>https://pobb.in/...</code> link below.
            </p>
          </div>
          <div className="filter-row">
            <button
              type="button"
              className={`pill-btn ${pobUpdateExisting ? 'active' : ''}`}
              onClick={() => setPobUpdateExisting(true)}
            >
              Update {activeCharacter.name}
            </button>
            <button
              type="button"
              className={`pill-btn ${!pobUpdateExisting ? 'active' : ''}`}
              onClick={() => setPobUpdateExisting(false)}
            >
              Import as New Exile
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 12 }}>
          <label className="field-label">
            PoB2 Export Code or https://pobb.in/... Link
            <input
              type="text"
              className="ark-input"
              placeholder="eNrtW1tv2zYQf... or https://pobb.in/AbCdEf123456"
              value={pobCode}
              onChange={(e) => setPobCode(e.target.value)}
            />
          </label>
          <label className="field-label">
            Character Name (optional override)
            <input
              type="text"
              className="ark-input"
              maxLength={40}
              placeholder="Leave blank to keep existing / imported name"
              value={pobName}
              onChange={(e) => setPobName(e.target.value)}
            />
          </label>
        </div>

        <button type="submit" className="btn btn-gold" disabled={importingPob || !pobCode.trim()}>
          <Download size={15} />{' '}
          {importingPob
            ? 'Syncing PoB2...'
            : pobUpdateExisting
              ? `Update ${activeCharacter.name} (Keeps Campaign Quests)`
              : 'Import as New Character'}
        </button>
      </form>

      {/* Visual Character Select Cards */}
      <section className="grimoire-card">
        <div className="card-header">
          <h2 className="card-title">
            <Users size={19} /> Your Exile Roster ({characters.length})
          </h2>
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
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ClassCrest className={char.className} size={48} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ color: 'var(--gold-bright)', fontSize: '0.98rem' }}>
                      {char.name}
                    </strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-parchment)' }}>
                      Lv {char.level} {char.className}
                      {char.ascendancy !== 'None' ? ` · ${char.ascendancy}` : ''}
                    </div>
                    <AttributeTriBar className={char.className} />
                  </div>
                </div>

                <div className="filter-row">
                  <span className="badge badge-gold">
                    {char.currentAct === 7 ? 'Endgame Atlas' : `Act ${char.currentAct}`}
                  </span>
                  <span className="badge badge-teal">{char.completedQuests.length} Quests</span>
                  <span className="badge">{char.source.toUpperCase()}</span>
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
                        <CheckCircle2 size={14} /> Active Exile
                      </>
                    ) : (
                      'Select Exile'
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-crimson"
                    aria-label={`Delete ${char.name}`}
                    onClick={() => setPendingDelete(char)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Visual Stat Tuner + New Exile Forge */}
      <div className="grid-2">
        <form className="grimoire-card" onSubmit={handleSaveStats}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <LifeEsGlobe life={editLife} energyShield={editEs} size={66} />
              <div>
                <h2 className="card-title">Tune {activeCharacter.name}</h2>
                <p className="card-subtitle">Live preview updates your Compass &amp; Resistance Radar.</p>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <ElementalResMatrix
              fire={editFire}
              cold={editCold}
              lightning={editLight}
              chaos={editChaos}
              target={editAct >= 5 ? 75 : editAct >= 3 ? 60 : editAct === 2 ? 45 : 25}
            />
          </div>

          <div className="grid-3" style={{ marginBottom: 12 }}>
            <label className="field-label">
              Level ({editLevel})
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
              Spirit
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

          <div className="grid-2" style={{ marginBottom: 12 }}>
            <label className="field-label">
              Fire Res: {editFire}%
              <input type="range" min={-60} max={90} value={editFire} onChange={(e) => setEditFire(Number(e.target.value))} />
            </label>
            <label className="field-label">
              Cold Res: {editCold}%
              <input type="range" min={-60} max={90} value={editCold} onChange={(e) => setEditCold(Number(e.target.value))} />
            </label>
            <label className="field-label">
              Lightning Res: {editLight}%
              <input type="range" min={-60} max={90} value={editLight} onChange={(e) => setEditLight(Number(e.target.value))} />
            </label>
            <label className="field-label">
              Chaos Res: {editChaos}%
              <input type="range" min={-60} max={90} value={editChaos} onChange={(e) => setEditChaos(Number(e.target.value))} />
            </label>
          </div>

          <label className="field-label" style={{ marginBottom: 14 }}>
            Journal Note
            <textarea
              className="ark-textarea"
              rows={2}
              maxLength={500}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
            />
          </label>

          <button type="submit" className="btn btn-gold" disabled={savingEdit}>
            <Save size={15} /> {savingEdit ? 'Saving...' : 'Save Character Stats'}
          </button>
        </form>

        <form className="grimoire-card" onSubmit={handleCreateSubmit}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <ClassCrest className={newClass} size={52} />
              <div>
                <h2 className="card-title">
                  <Plus size={19} /> Forge New Exile Manually
                </h2>
                <p className="card-subtitle">Start tracking any of the 10 PoE 2 classes.</p>
              </div>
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
                Level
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
              <Plus size={15} /> {creating ? 'Forging Exile...' : 'Create & Track Character'}
            </button>
          </div>
        </form>
      </div>

      {/* Accessible In-App Delete Confirmation Modal */}
      {pendingDelete && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
          <div className="modal-card">
            <h3 id="delete-modal-title" style={{ color: 'var(--crimson)' }}>
              Delete {pendingDelete.name}?
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-parchment)' }}>
              This removes <strong>{pendingDelete.name}</strong> (Lv {pendingDelete.level}{' '}
              {pendingDelete.className}) and its saved quest checklist from your roster.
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
