import { useState } from 'react';
import {
  Check,
  ChevronDown,
  MapPin,
  Search,
  Shield,
  Skull,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ACT_ARTWORK, CircularProgressRing } from './PoEVisuals';
import { CAMPAIGN_ACTS } from '../data/campaign';
import type { CampaignQuest, CharacterProfile } from '../types/poe2';

interface CampaignWalkthroughProps {
  character: CharacterProfile;
  selectedAct: number;
  focusedQuestId: string | null;
  onSelectAct: (act: number) => void;
  onToggleQuest: (questId: string) => Promise<void>;
  onSetCurrentAct: (act: number) => Promise<void>;
}

type QuestFilter = 'all' | 'main' | 'side' | 'bonuses' | 'remaining';

export function CampaignWalkthrough({
  character,
  selectedAct,
  focusedQuestId,
  onSelectAct,
  onToggleQuest,
  onSetCurrentAct,
}: CampaignWalkthroughProps) {
  const [filter, setFilter] = useState<QuestFilter>('all');
  const [search, setSearch] = useState('');
  const [showProTips, setShowProTips] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const actGuide = CAMPAIGN_ACTS.find((a) => a.actNumber === selectedAct) ?? CAMPAIGN_ACTS[0];
  const completedSet = new Set(character.completedQuests);

  const actCompletedCount = actGuide.quests.filter((q) => completedSet.has(q.id)).length;
  const actPct = Math.round((actCompletedCount / Math.max(1, actGuide.quests.length)) * 100);

  const filteredQuests = actGuide.quests.filter((q) => {
    if (filter === 'main' && q.type !== 'main' && q.type !== 'boss') return false;
    if (filter === 'side' && q.type !== 'side' && q.type !== 'trial') return false;
    if (filter === 'bonuses' && !q.permanentReward && !q.choiceReward) return false;
    if (filter === 'remaining' && completedSet.has(q.id)) return false;

    if (search.trim()) {
      const term = search.trim().toLowerCase();
      const hay = `${q.title} ${q.zoneRoute} ${q.summary} ${q.permanentReward?.label ?? ''}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    return true;
  });

  const firstUncompletedId =
    actGuide.quests.find((q) => !completedSet.has(q.id))?.id ?? actGuide.quests[0]?.id ?? null;

  async function handleCheck(quest: CampaignQuest) {
    setBusyId(quest.id);
    try {
      await onToggleQuest(quest.id);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Visual 7-Act Artwork Gallery Selector */}
      <section className="grimoire-card">
        <div className="card-header">
          <div>
            <h1 className="card-title">
              <MapPin size={20} /> Wraeclast Campaign World Atlas
            </h1>
            <p className="card-subtitle">
              Select any Act to inspect its visual mission trail, side bosses, and permanent rewards.
            </p>
          </div>
          <label className="filter-row" style={{ fontSize: '0.82rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showProTips}
              onChange={(e) => setShowProTips(e.target.checked)}
            />
            Pro Speedrun Tips
          </label>
        </div>

        <div className="act-gallery-grid">
          {CAMPAIGN_ACTS.map((act) => {
            const doneCount = act.quests.filter((q) => completedSet.has(q.id)).length;
            const pct = Math.round((doneCount / Math.max(1, act.quests.length)) * 100);
            const isCurrent = character.currentAct === act.actNumber;
            const isSelected = selectedAct === act.actNumber;
            return (
              <button
                key={act.actNumber}
                type="button"
                className={`act-visual-tile ${isSelected ? 'selected' : ''}`}
                style={{ backgroundImage: `url('${ACT_ARTWORK[act.actNumber]}')` }}
                onClick={() => onSelectAct(act.actNumber)}
              >
                <div className="act-visual-tile-overlay">
                  <div className="filter-row" style={{ justifyContent: 'space-between' }}>
                    <span className={`badge ${isSelected ? 'badge-gold' : ''}`}>
                      {act.actNumber === 7 ? 'ATLAS' : `ACT ${act.actNumber}`}
                    </span>
                    {isCurrent && <span className="badge badge-teal">HERE ★</span>}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#fff' }}>
                      {act.hubTown}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--gold-bright)', fontFamily: 'var(--font-mono)' }}>
                      Lv {act.levelRange[0]}–{act.levelRange[1]} · {doneCount}/{act.quests.length}
                    </div>
                    <div className="progress-track" style={{ marginTop: 5, height: 5 }}>
                      <div className="progress-fill teal" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Act Panorama Header */}
      <section
        className="visual-hero-banner"
        style={{ backgroundImage: `url('${ACT_ARTWORK[actGuide.actNumber]}')` }}
      >
        <div className="visual-hero-overlay">
          <div className="hud-row">
            <div style={{ flex: 1, minWidth: 260 }}>
              <div className="filter-row" style={{ marginBottom: 8 }}>
                <span className="badge badge-gold">Hub: {actGuide.hubTown}</span>
                <span className="badge badge-teal">
                  Lv {actGuide.levelRange[0]}–{actGuide.levelRange[1]}
                </span>
                <span className="badge badge-amber">Target Res: {actGuide.recommendedRes}%</span>
                <span className="badge badge-spirit">{actGuide.keyUnlock}</span>
              </div>
              <h2 style={{ fontSize: '1.5rem', color: 'var(--gold-bright)' }}>{actGuide.name}</h2>
              <p className="card-subtitle" style={{ maxWidth: 680 }}>
                {actGuide.subtitle}
              </p>
            </div>

            <div className="hud-globes-group">
              <CircularProgressRing
                percent={actPct}
                label={`${actCompletedCount}/${actGuide.quests.length}`}
                sublabel="CLEARED"
                color="#4ec4b8"
                size={88}
              />
              {character.currentAct !== actGuide.actNumber && (
                <button
                  type="button"
                  className="btn btn-sm btn-gold"
                  onClick={() => onSetCurrentAct(actGuide.actNumber)}
                >
                  Move {character.name} Here
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="filter-row" style={{ justifyContent: 'space-between' }}>
        <div className="filter-row">
          {(
            [
              ['all', 'All Nodes'],
              ['main', 'Main & Bosses'],
              ['side', 'Side & Trials'],
              ['bonuses', 'Permanent Rewards'],
              ['remaining', 'Uncompleted'],
            ] as Array<[QuestFilter, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`pill-btn ${filter === key ? 'active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: 230 }}>
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            type="search"
            className="ark-input"
            style={{ paddingLeft: 32 }}
            placeholder="Filter zone, boss, reward..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {/* Connected Waypoint Node Timeline */}
      <div className="quest-timeline">
        {filteredQuests.length === 0 ? (
          <div className="grimoire-card">
            <p className="card-subtitle">No missions match this filter in {actGuide.name}.</p>
          </div>
        ) : (
          filteredQuests.map((quest) => {
            const isDone = completedSet.has(quest.id);
            const isUnderleveled = character.level + 2 < quest.recommendedLevel;
            const isFocused = focusedQuestId === quest.id;
            const shouldOpenByDefault = isFocused || (!isDone && quest.id === firstUncompletedId);
            const zoneSegments = quest.zoneRoute.split('→').map((s) => s.trim());

            return (
              <article
                key={quest.id}
                className={`quest-card ${isDone ? 'completed' : ''} ${isFocused ? 'focused' : ''}`}
              >
                <span
                  className={`quest-node-dot ${
                    isDone ? 'done' : quest.type === 'boss' ? 'boss' : quest.type === 'trial' ? 'trial' : ''
                  }`}
                  aria-hidden="true"
                />

                <div className="quest-header">
                  <button
                    type="button"
                    aria-label={`Mark ${quest.title} as ${isDone ? 'incomplete' : 'completed'}`}
                    className={`quest-check ${isDone ? 'checked' : ''}`}
                    disabled={busyId === quest.id}
                    onClick={() => handleCheck(quest)}
                  >
                    {isDone && <Check size={15} />}
                  </button>

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
                    <div className="filter-row">
                      <span
                        className={`badge ${
                          quest.type === 'boss'
                            ? 'badge-crimson'
                            : quest.type === 'trial'
                              ? 'badge-spirit'
                              : quest.type === 'side'
                                ? 'badge-gold'
                                : 'badge-teal'
                        }`}
                      >
                        {quest.type === 'boss'
                          ? 'ACT BOSS'
                          : quest.type === 'trial'
                            ? 'TRIAL'
                            : quest.type === 'side'
                              ? 'SIDE QUEST'
                              : 'MAIN STORY'}
                      </span>
                      <span className="badge">Lv {quest.recommendedLevel}</span>
                      {quest.permanentReward && (
                        <span className="badge badge-gold">
                          <Zap size={12} /> {quest.permanentReward.label}
                        </span>
                      )}
                      {isUnderleveled && !isDone && (
                        <span className="badge badge-crimson">
                          Underleveled (Lv {character.level})
                        </span>
                      )}
                    </div>

                    <h3
                      style={{
                        fontSize: '1.06rem',
                        textDecoration: isDone ? 'line-through' : 'none',
                        color: isDone ? 'var(--text-muted)' : 'var(--text-ivory)',
                      }}
                    >
                      {quest.order}. {quest.title}
                    </h3>

                    {/* Visual Zone Path Chips */}
                    <div className="zone-route-chips">
                      {zoneSegments.map((seg, idx) => (
                        <span key={`${quest.id}-${seg}-${idx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <span className="zone-chip">{seg}</span>
                          {idx < zoneSegments.length - 1 && (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>→</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Collapsible Step & Boss Details (Keeps page super scannable!) */}
                <details className="grimoire-drawer" open={shouldOpenByDefault}>
                  <summary>
                    <span>
                      {quest.bossTactics
                        ? `Walkthrough Steps & ${quest.bossTactics.bossName} Boss Tactics`
                        : `Walkthrough Steps (${quest.beginnerSteps.length})`}
                    </span>
                    <ChevronDown size={16} />
                  </summary>

                  <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>
                    <div className="stat-tile">
                      <ol
                        style={{
                          margin: 0,
                          paddingLeft: 18,
                          fontSize: '0.85rem',
                          color: 'var(--text-ivory)',
                          display: 'grid',
                          gap: 5,
                        }}
                      >
                        {quest.beginnerSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    {quest.choiceReward && (
                      <div className="stat-tile" style={{ borderColor: 'var(--border-gold)' }}>
                        <span className="stat-label">Permanent Choice Bonus</span>
                        <span style={{ fontSize: '0.84rem', color: 'var(--gold-bright)' }}>
                          {quest.choiceReward}
                        </span>
                      </div>
                    )}

                    {quest.bossTactics && (
                      <div className="boss-box">
                        <div className="filter-row">
                          <Skull size={15} color="#ff9c9c" />
                          <strong>{quest.bossTactics.bossName}</strong>
                          <span className="badge badge-crimson">
                            <Shield size={11} /> {quest.bossTactics.recommendedRes}
                          </span>
                          {quest.bossTactics.damageTypes.map((dmg) => (
                            <span key={dmg} className="badge">
                              {dmg}
                            </span>
                          ))}
                        </div>
                        <div className="filter-row">
                          {quest.bossTactics.keyMechanics.map((m) => (
                            <span key={m} className="badge badge-amber">
                              {m}
                            </span>
                          ))}
                        </div>
                        <div>
                          <strong>Dodge Cue:</strong> {quest.bossTactics.dodgeCue}
                        </div>
                      </div>
                    )}

                    {showProTips && (
                      <div className="pro-tip-box">
                        <Sparkles size={13} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                        <strong>Pro Shortcut:</strong> {quest.proTip}
                      </div>
                    )}
                  </div>
                </details>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
