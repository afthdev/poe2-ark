import { useState } from 'react';
import {
  Check,
  MapPin,
  Search,
  Shield,
  Skull,
  Sparkles,
  Zap,
} from 'lucide-react';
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
      {/* Act Selector Strip */}
      <section className="grimoire-card">
        <div className="card-header">
          <div>
            <h1 className="card-title">
              <MapPin size={20} /> Complete 6-Act Campaign &amp; Side-Quest Walkthrough
            </h1>
            <p className="card-subtitle">
              Step-by-step instructions for every main mission, side boss, Ascendancy trial, and permanent reward—tailored to{' '}
              <strong>{character.name}</strong> (Lv {character.level} {character.className}).
            </p>
          </div>
          <label className="filter-row" style={{ fontSize: '0.82rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showProTips}
              onChange={(e) => setShowProTips(e.target.checked)}
            />
            Show Pro Speedrun Tips
          </label>
        </div>

        <div className="filter-row">
          {CAMPAIGN_ACTS.map((act) => {
            const doneCount = act.quests.filter((q) => completedSet.has(q.id)).length;
            const isCurrent = character.currentAct === act.actNumber;
            const isSelected = selectedAct === act.actNumber;
            return (
              <button
                key={act.actNumber}
                type="button"
                className={`pill-btn ${isSelected ? 'active' : ''}`}
                onClick={() => onSelectAct(act.actNumber)}
              >
                {act.actNumber === 7 ? 'Endgame Atlas' : `Act ${act.actNumber}`}{' '}
                <span style={{ opacity: 0.78, fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                  ({doneCount}/{act.quests.length})
                </span>
                {isCurrent ? ' ★' : ''}
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Act Overview Banner */}
      <section className="grimoire-card highlight">
        <div className="card-header">
          <div>
            <div className="filter-row" style={{ marginBottom: 6 }}>
              <span className="badge badge-gold">Hub: {actGuide.hubTown}</span>
              <span className="badge badge-teal">
                Lv {actGuide.levelRange[0]}–{actGuide.levelRange[1]}
              </span>
              <span className="badge badge-amber">
                Recommended Res: {actGuide.recommendedRes}% Elemental
              </span>
              <span className="badge badge-spirit">{actGuide.keyUnlock}</span>
            </div>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-bright)' }}>{actGuide.name}</h2>
            <p className="card-subtitle">{actGuide.actOverview}</p>
          </div>

          {character.currentAct !== actGuide.actNumber && (
            <button
              type="button"
              className="btn btn-sm btn-gold"
              onClick={() => onSetCurrentAct(actGuide.actNumber)}
            >
              Set as {character.name}’s Current Act
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="progress-track" style={{ flex: 1 }}>
            <div className="progress-fill teal" style={{ width: `${actPct}%` }} />
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--teal)' }}>
            {actCompletedCount}/{actGuide.quests.length} Cleared ({actPct}%)
          </span>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="filter-row" style={{ justifyContent: 'space-between' }}>
        <div className="filter-row">
          {(
            [
              ['all', 'All Missions'],
              ['main', 'Main Story & Bosses'],
              ['side', 'Side Quests & Trials'],
              ['bonuses', 'Permanent Bonuses Only'],
              ['remaining', 'Uncompleted Only'],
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
            placeholder="Search quest, boss, or zone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {/* Quest Step Cards */}
      <div style={{ display: 'grid', gap: 14 }}>
        {filteredQuests.length === 0 ? (
          <div className="grimoire-card">
            <p className="card-subtitle">No missions match this filter in {actGuide.name}.</p>
          </div>
        ) : (
          filteredQuests.map((quest) => {
            const isDone = completedSet.has(quest.id);
            const isUnderleveled = character.level + 2 < quest.recommendedLevel;
            const isFocused = focusedQuestId === quest.id;

            return (
              <article
                key={quest.id}
                className={`quest-card ${isDone ? 'completed' : ''} ${isFocused ? 'focused' : ''}`}
              >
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

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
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
                          ? 'Act Boss'
                          : quest.type === 'trial'
                            ? 'Ascendancy Trial'
                            : quest.type === 'side'
                              ? 'Side Quest'
                              : 'Main Story'}
                      </span>
                      <span className="badge">Rec. Lv {quest.recommendedLevel}</span>
                      <span className="badge">NPC: {quest.npc}</span>
                      {quest.permanentReward && (
                        <span className="badge badge-gold">
                          <Zap size={12} /> {quest.permanentReward.label}
                        </span>
                      )}
                      {isUnderleveled && !isDone && (
                        <span className="badge badge-crimson">
                          Caution: {character.name} is Lv {character.level}
                        </span>
                      )}
                    </div>

                    <h3 style={{ fontSize: '1.08rem', textDecoration: isDone ? 'line-through' : 'none' }}>
                      {quest.order}. {quest.title}
                    </h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--gold)' }}>
                      Route: {quest.zoneRoute}
                    </div>
                    <p style={{ fontSize: '0.87rem', color: 'var(--text-parchment)' }}>{quest.summary}</p>
                  </div>
                </div>

                {/* Step-by-step instructions */}
                <div className="stat-tile">
                  <span className="stat-label">Step-by-Step How to Clear</span>
                  <ol
                    style={{
                      margin: '4px 0 0',
                      paddingLeft: 20,
                      fontSize: '0.86rem',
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
                    <span style={{ fontSize: '0.85rem', color: 'var(--gold-bright)' }}>
                      {quest.choiceReward}
                    </span>
                  </div>
                )}

                {quest.bossTactics && (
                  <div className="boss-box">
                    <div className="filter-row">
                      <Skull size={15} color="#ff9c9c" />
                      <strong>Boss Tactics: {quest.bossTactics.bossName}</strong>
                      <span className="badge badge-crimson">
                        <Shield size={11} /> {quest.bossTactics.recommendedRes}
                      </span>
                      <span className="badge">
                        Damage: {quest.bossTactics.damageTypes.join(' / ')}
                      </span>
                    </div>
                    <div>
                      <strong>Watch For:</strong> {quest.bossTactics.keyMechanics.join(' · ')}
                    </div>
                    <div>
                      <strong>Dodge Cue:</strong> {quest.bossTactics.dodgeCue}
                    </div>
                  </div>
                )}

                {showProTips && (
                  <div className="pro-tip-box">
                    <Sparkles size={13} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                    <strong>Pro Tip:</strong> {quest.proTip}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
