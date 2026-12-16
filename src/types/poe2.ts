export type PoeClassName =
  | 'Ranger'
  | 'Mercenary'
  | 'Warrior'
  | 'Monk'
  | 'Witch'
  | 'Sorceress'
  | 'Huntress'
  | 'Druid'
  | 'Shadow'
  | 'Duelist';

export type AscendancyName =
  | 'None'
  | 'Deadeye'
  | 'Pathfinder'
  | 'Tactician'
  | 'Gemling Legionnaire'
  | 'Witch Hunter'
  | 'Titan'
  | 'Warbringer'
  | 'Smith of Kitava'
  | 'Martial Artist'
  | 'Invoker'
  | 'Acolyte of Chayula'
  | 'Blood Mage'
  | 'Infernalist'
  | 'Lich'
  | 'Stormweaver'
  | 'Chronomancer'
  | 'Disciple'
  | 'Amazon'
  | 'Spirit Walker'
  | 'Ritualist'
  | 'Shaman'
  | 'Oracle'
  | 'Assassin'
  | 'Infiltrator'
  | 'Knight'
  | 'Master at Arms';

export interface CharacterStats {
  life: number;
  energyShield: number;
  spirit: number;
  fireRes: number;
  coldRes: number;
  lightningRes: number;
  chaosRes: number;
}

export interface PobSkillGroup {
  mainSkill: string;
  supports: string[];
}

export interface PobGearItem {
  slot: string;
  itemName: string;
}

export interface PobSnapshot {
  dps: number | null;
  skills: PobSkillGroup[];
  gear: PobGearItem[];
  sourceUrl: string | null;
  importedAt: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  className: PoeClassName;
  ascendancy: AscendancyName;
  level: number;
  currentAct: number; // 1-6 = Campaign Acts, 7 = Endgame Atlas
  league: string;
  source: 'demo' | 'manual' | 'ggg' | 'pob';
  targetBuildId: string | null;
  stats: CharacterStats;
  pobData?: PobSnapshot | null;
  completedQuests: string[];
  notes: string;
  updatedAt: string;
}

export interface LinkedSteamProvider {
  connected: boolean;
  personaName?: string;
  steamIdMasked?: string;
  connectedAt?: string;
}

export interface LinkedGggProvider {
  connected: boolean;
  accountName?: string;
  realm?: string;
  connectedAt?: string;
}

export interface SafeUser {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  authProvider: 'demo' | 'steam' | 'ggg';
  activeCharacterId: string | null;
  linkedProviders: {
    steam: LinkedSteamProvider;
    ggg: LinkedGggProvider;
  };
}

export interface ProviderStatus {
  steamOpenIdEnabled: boolean;
  steamWebApiConfigured: boolean;
  gggOAuthConfigured: boolean;
  latestPatch: string;
  league: string;
}

export interface SessionResponse {
  authenticated: boolean;
  csrfToken?: string;
  user?: SafeUser;
  characters?: CharacterProfile[];
  providers: ProviderStatus;
}

export type PermanentBonusCategory =
  | 'passive_points'
  | 'spirit'
  | 'resistance'
  | 'life'
  | 'mana'
  | 'utility'
  | 'ascendancy';

export interface PermanentReward {
  label: string;
  category: PermanentBonusCategory;
  amount: number;
  unit: string;
}

export interface BossTactics {
  bossName: string;
  damageTypes: string[];
  recommendedRes: string;
  keyMechanics: string[];
  dodgeCue: string;
}

export interface CampaignQuest {
  id: string;
  act: number;
  order: number;
  title: string;
  type: 'main' | 'side' | 'trial' | 'boss';
  recommendedLevel: number;
  zoneRoute: string;
  npc: string;
  summary: string;
  beginnerSteps: string[];
  proTip: string;
  permanentReward?: PermanentReward;
  choiceReward?: string;
  bossTactics?: BossTactics;
}

export interface ActGuide {
  actNumber: number;
  name: string;
  subtitle: string;
  hubTown: string;
  levelRange: [number, number];
  recommendedRes: number;
  actOverview: string;
  keyUnlock: string;
  quests: CampaignQuest[];
}

export interface SkillLinkStage {
  stageLabel: string;
  levelRange: string;
  primarySkill: string;
  supports: string[];
  secondarySkill: string;
  spiritAuras: string[];
  notes: string;
}

export interface GearPriority {
  slot: string;
  priorityStats: string[];
  newbieTip: string;
}

export interface BuildGuide {
  id: string;
  title: string;
  className: PoeClassName;
  ascendancy: AscendancyName;
  difficulty: 'Newbie Friendly' | 'Intermediate' | 'Advanced';
  budget: 'Zero Currency / SSF' | 'Budget Friendly' | 'Endgame Investment';
  playstyleTags: string[];
  patchTag: string;
  summary: string;
  whyPlayThis: string;
  ascendancyOrder: string[];
  passivePriorities: string[];
  skillProgression: SkillLinkStage[];
  gearPriorities: GearPriority[];
  commonPitfalls: string[];
}

export interface MechanicTopic {
  id: string;
  title: string;
  category: 'Core Basics' | 'Combat & Ailments' | 'Defenses' | 'Crafting & Economy' | 'Endgame';
  difficulty: 'Beginner' | 'Intermediate' | 'Pro';
  shortSummary: string;
  newbieExplanation: string[];
  proMechanics: string[];
  actionChecklist: string[];
  commonMistake: string;
}

export interface PatchChange {
  category:
    | 'Campaign'
    | 'Classes & Skills'
    | 'Passive Tree'
    | 'Ailments & Combat'
    | 'Endgame & Atlas'
    | 'QoL & Bugfixes';
  headline: string;
  detail: string;
  impactLevel: 'Major' | 'Buff' | 'Nerf' | 'Rework' | 'QoL';
  affectedClasses?: PoeClassName[];
}

export interface PatchRelease {
  version: string;
  title: string;
  releaseDate: string;
  badge: 'Latest' | 'Major Release' | 'Archive';
  tldr: string;
  changes: PatchChange[];
}

export interface ActionDirective {
  id: string;
  priority: 'critical' | 'high' | 'recommended';
  category: string;
  title: string;
  whyItMatters: string;
  possibleWays: string[];
  targetTab: AppTab;
  targetAct?: number;
  targetQuestId?: string;
}

export type AppTab = 'compass' | 'campaign' | 'builds' | 'codex' | 'patches' | 'vault';
