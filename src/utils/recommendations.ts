import { ALL_CAMPAIGN_QUESTS, CAMPAIGN_ACTS, getActGuide } from '../data/campaign';
import { BUILD_GUIDES } from '../data/builds';
import { PATCH_RELEASES } from '../data/patches';
import type { ActionDirective, BuildGuide, CampaignQuest, CharacterProfile, PatchChange } from '../types/poe2';

export interface PermanentBonusProgress {
  passivePoints: { earned: number; total: number };
  spirit: { earned: number; total: number };
  elementalRes: { earned: number; total: number };
  ascendancyPoints: { earned: number; total: number };
  maxLifeBonus: { flat: number; percent: number };
  maxManaPercent: number;
  missingBonusQuests: CampaignQuest[];
}

export interface CharacterDiagnostics {
  currentActGuide: ReturnType<typeof getActGuide>;
  levelPacing: 'underleveled' | 'on_pace' | 'ahead';
  levelMessage: string;
  lowestEleRes: { element: string; value: number; target: number };
  resStatus: 'critical' | 'caution' | 'capped';
  bonusProgress: PermanentBonusProgress;
  nextCampaignQuest: CampaignQuest | null;
  directives: ActionDirective[];
  recommendedBuilds: BuildGuide[];
  activeBuild: BuildGuide | null;
  relevantPatchChanges: Array<PatchChange & { version: string }>;
  overallProgressPct: number;
}

export function computePermanentBonuses(completedQuests: string[]): PermanentBonusProgress {
  const done = new Set(completedQuests);
  let passivePoints = 0;
  let spirit = 0;
  let elementalRes = 0;
  let ascendancyPoints = 0;
  let flatLife = 0;
  let percentLife = 0;
  let maxManaPercent = 0;
  const missingBonusQuests: CampaignQuest[] = [];

  for (const quest of ALL_CAMPAIGN_QUESTS) {
    if (!quest.permanentReward) continue;
    const isDone = done.has(quest.id);
    if (!isDone) {
      missingBonusQuests.push(quest);
      continue;
    }

    switch (quest.permanentReward.category) {
      case 'passive_points':
        passivePoints += quest.permanentReward.amount;
        break;
      case 'spirit':
        spirit += quest.permanentReward.amount;
        break;
      case 'resistance':
        elementalRes += quest.permanentReward.amount;
        // Two resistance quests in Act 2 & Act 3 also bundle +2 Passive Points
        if (quest.id === 'act2_clan_relics' || quest.id === 'act3_blackjaw_fire_res') {
          passivePoints += 2;
        }
        break;
      case 'ascendancy':
        ascendancyPoints += quest.permanentReward.amount;
        break;
      case 'life':
        if (quest.permanentReward.unit.includes('%')) {
          percentLife += quest.permanentReward.amount;
        } else {
          flatLife += quest.permanentReward.amount;
        }
        break;
      case 'mana':
        maxManaPercent += quest.permanentReward.amount;
        break;
      default:
        break;
    }
  }

  return {
    passivePoints: { earned: Math.min(24, passivePoints), total: 24 },
    spirit: { earned: Math.min(100, spirit), total: 100 },
    elementalRes: { earned: Math.min(30, elementalRes), total: 30 },
    ascendancyPoints: { earned: Math.min(8, ascendancyPoints), total: 8 },
    maxLifeBonus: { flat: flatLife, percent: percentLife },
    maxManaPercent,
    missingBonusQuests,
  };
}

export function analyzeCharacter(character: CharacterProfile): CharacterDiagnostics {
  const currentActGuide = getActGuide(character.currentAct);
  const completedSet = new Set(character.completedQuests);
  const bonusProgress = computePermanentBonuses(character.completedQuests);

  // Level pacing vs current Act
  const [minLvl, maxLvl] = currentActGuide.levelRange;
  let levelPacing: 'underleveled' | 'on_pace' | 'ahead' = 'on_pace';
  let levelMessage = `Level ${character.level} is right on pace for ${currentActGuide.name} (Lv ${minLvl}–${maxLvl}).`;
  if (character.level < minLvl - 1) {
    levelPacing = 'underleveled';
    levelMessage = `Level ${character.level} is behind ${currentActGuide.name} (Lv ${minLvl}–${maxLvl}). Gain ${minLvl - character.level} levels before tackling the Act boss.`;
  } else if (character.level > maxLvl + 2 && character.currentAct < 7) {
    levelPacing = 'ahead';
    levelMessage = `Level ${character.level} is ahead of ${currentActGuide.name}—you can push straight through the Act boss safely!`;
  }

  // Elemental resistance check
  const targetRes = currentActGuide.recommendedRes;
  const eleResList = [
    { element: 'Fire', value: character.stats.fireRes },
    { element: 'Cold', value: character.stats.coldRes },
    { element: 'Lightning', value: character.stats.lightningRes },
  ].sort((a, b) => a.value - b.value);
  const lowest = eleResList[0];

  let resStatus: 'critical' | 'caution' | 'capped' = 'capped';
  if (lowest.value < targetRes - 15) {
    resStatus = 'critical';
  } else if (lowest.value < targetRes) {
    resStatus = 'caution';
  }

  // Find next uncompleted quest in current or earlier act
  const orderedQuests = CAMPAIGN_ACTS.flatMap((a) => a.quests);
  const nextCampaignQuest =
    orderedQuests.find((q) => q.act === character.currentAct && !completedSet.has(q.id)) ??
    orderedQuests.find((q) => !completedSet.has(q.id)) ??
    null;

  // Missing permanent bonuses from earlier or current Act
  const missedEarlierBonuses = bonusProgress.missingBonusQuests.filter(
    (q) => q.act <= character.currentAct,
  );

  // Build recommendations prioritized by active class & ascendancy
  const sortedBuilds = [...BUILD_GUIDES].sort((a, b) => {
    const score = (build: BuildGuide) => {
      let pts = 0;
      if (build.id === character.targetBuildId) pts += 100;
      if (build.className === character.className) pts += 50;
      if (character.ascendancy !== 'None' && build.ascendancy === character.ascendancy) pts += 30;
      if (build.difficulty === 'Newbie Friendly') pts += 5;
      return pts;
    };
    return score(b) - score(a);
  });

  const activeBuild =
    BUILD_GUIDES.find((b) => b.id === character.targetBuildId) ??
    sortedBuilds.find((b) => b.className === character.className) ??
    null;

  // Build prioritized "What You Must Do Next" directives
  const directives: ActionDirective[] = [];

  if (resStatus === 'critical' || resStatus === 'caution') {
    const runeMap: Record<string, string> = {
      Fire: 'Desert Rune (+12% Fire Res)',
      Cold: 'Glacial Rune (+12% Cold Res)',
      Lightning: 'Storm Rune (+12% Lightning Res)',
    };
    directives.push({
      id: 'dir_fix_res',
      priority: resStatus === 'critical' ? 'critical' : 'high',
      category: 'Survivability Check',
      title: `Raise ${lowest.element} Resistance from ${lowest.value}% toward ${targetRes}%`,
      whyItMatters: `In ${currentActGuide.name}, uncapped ${lowest.element} Resistance multiplies incoming boss damage dramatically—this is the fastest way to stop sudden deaths.`,
      possibleWays: [
        `Salvage socketed drops at the Salvaging Bench for Artificer's Orbs, then socket a ${runeMap[lowest.element]} into armour or helm.`,
        `Check town vendors in ${currentActGuide.hubTown} after every level up for ${lowest.element} Resistance Rings (Ruby / Sapphire / Topaz).`,
        'Complete Act side bosses granting permanent +10% Cold (Act 1 Beira), +10% Lightning (Act 2 Deshar), and +10% Fire (Act 3 Blackjaw).',
      ],
      targetTab: 'codex',
    });
  }

  if (missedEarlierBonuses.length > 0) {
    const topBonus = missedEarlierBonuses[0];
    directives.push({
      id: `dir_bonus_${topBonus.id}`,
      priority: topBonus.permanentReward?.category === 'spirit' || topBonus.permanentReward?.category === 'ascendancy' ? 'critical' : 'high',
      category: `Missing Permanent Power (Act ${topBonus.act})`,
      title: `Claim ${topBonus.permanentReward?.label}: ${topBonus.title}`,
      whyItMatters: `You skipped or haven't checked off a permanent character upgrade in Act ${topBonus.act} (${topBonus.zoneRoute}). Permanent Spirit, Passive Points, and Ascendancy points stay with ${character.name} forever.`,
      possibleWays: [
        `Waypoint to ${topBonus.zoneRoute}.`,
        topBonus.beginnerSteps[0],
        `Pro shortcut: ${topBonus.proTip}`,
      ],
      targetTab: 'campaign',
      targetAct: topBonus.act,
      targetQuestId: topBonus.id,
    });
  }

  if (nextCampaignQuest) {
    directives.push({
      id: `dir_next_${nextCampaignQuest.id}`,
      priority: 'recommended',
      category: `Next Campaign Step (Act ${nextCampaignQuest.act})`,
      title: nextCampaignQuest.title,
      whyItMatters: nextCampaignQuest.summary,
      possibleWays: [
        `Route: ${nextCampaignQuest.zoneRoute} (Recommended Lv ${nextCampaignQuest.recommendedLevel}).`,
        ...nextCampaignQuest.beginnerSteps.slice(0, 2),
      ],
      targetTab: 'campaign',
      targetAct: nextCampaignQuest.act,
      targetQuestId: nextCampaignQuest.id,
    });
  }

  if (activeBuild) {
    const stageIdx =
      character.currentAct <= 2 ? 0 : character.currentAct <= 4 ? Math.min(1, activeBuild.skillProgression.length - 1) : activeBuild.skillProgression.length - 1;
    const stage = activeBuild.skillProgression[stageIdx];
    directives.push({
      id: `dir_build_${activeBuild.id}`,
      priority: 'recommended',
      category: 'Build & Skill Milestone',
      title: `Set up ${stage.primarySkill} + ${stage.supports.slice(0, 3).join(', ')}`,
      whyItMatters: `Tailored for your ${character.className} (${activeBuild.title}) during ${stage.stageLabel}.`,
      possibleWays: [
        `Main Skill: ${stage.primarySkill} supported by ${stage.supports.join(' + ')}.`,
        `Boss Combo / Utility: ${stage.secondarySkill}.`,
        `Spirit Auras to toggle ON: ${stage.spiritAuras.join(', ')}.`,
      ],
      targetTab: 'builds',
    });
  }

  // Relevant patch notes impacting this class
  const relevantPatchChanges: Array<PatchChange & { version: string }> = [];
  for (const patch of PATCH_RELEASES) {
    for (const change of patch.changes) {
      if (
        !change.affectedClasses ||
        change.affectedClasses.includes(character.className)
      ) {
        relevantPatchChanges.push({ ...change, version: patch.version });
      }
    }
  }

  const overallProgressPct = Math.round(
    (character.completedQuests.length / Math.max(1, ALL_CAMPAIGN_QUESTS.length)) * 100,
  );

  return {
    currentActGuide,
    levelPacing,
    levelMessage,
    lowestEleRes: { ...lowest, target: targetRes },
    resStatus,
    bonusProgress,
    nextCampaignQuest,
    directives: directives.slice(0, 4),
    recommendedBuilds: sortedBuilds,
    activeBuild,
    relevantPatchChanges: relevantPatchChanges.slice(0, 6),
    overallProgressPct,
  };
}
