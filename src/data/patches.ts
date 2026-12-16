import type { PatchRelease } from '../types/poe2';

export const PATCH_RELEASES: PatchRelease[] = [
  {
    version: '1.0.0c',
    title: 'Post-Launch Balance & Act 5–6 Polish Hotfix',
    releaseDate: '2026-12-15',
    badge: 'Latest',
    tldr:
      'Refines Act 5 Blighted Crypt & Cistern progression readability, smooths early Shadow/Duelist leveling mana costs, and tunes Conqueror Citadel Waystone drop weights.',
    changes: [
      {
        category: 'Campaign',
        headline: 'Act 5 Side Objective Minimap Markers Clarified',
        detail:
          'Talking to the Madman in The Undercroft now reliably pins The Cistern and Den of Pleasure side entrances on the Act 5 world map so players do not miss +5% Max Life or Passive Points.',
        impactLevel: 'QoL',
      },
      {
        category: 'Classes & Skills',
        headline: 'Shadow Dagger & Trap Early Mana Cost Reduced by 18%',
        detail:
          'Viper Lash, Venomous Flurry, and Shrapnel Trap now consume less mana during Acts 1–3 to keep dual-dagger combos fluid before mana leech comes online.',
        impactLevel: 'Buff',
        affectedClasses: ['Shadow'],
      },
      {
        category: 'Classes & Skills',
        headline: 'Duelist Parry Riposte Stagger Window Widened',
        detail:
          'Sword parry counter-window extended by 120ms and Crimson Tempest bleed application radius increased by 15%.',
        impactLevel: 'Buff',
        affectedClasses: ['Duelist'],
      },
      {
        category: 'Endgame & Atlas',
        headline: 'Conqueror Citadel Beam Visibility & Waystone Sustain',
        detail:
          'Citadel directional beams in the Atlas fog are now brighter from 20% farther away, and Tier 11–15 Bosses guarantee at least one equal-or-higher Waystone drop.',
        impactLevel: 'Buff',
      },
      {
        category: 'QoL & Bugfixes',
        headline: 'Native Mac Client Metal Shader Stutter Fixes',
        detail:
          'Reduced shader compilation hitches when entering Act 5 Oriath Docks and heavy Breach encounters on Apple Silicon Macs.',
        impactLevel: 'QoL',
      },
    ],
  },
  {
    version: '1.0.0b',
    title: 'Ailment Tuning & Boss Dodge-Roll Responsiveness',
    releaseDate: '2026-12-13',
    badge: 'Archive',
    tldr:
      'Follow-up tuning pass on Bleeding & Poison boss scaling, plus smoother dodge-roll cancel timings against Act 6 & Pinnacle attacks.',
    changes: [
      {
        category: 'Ailments & Combat',
        headline: 'Bleed & Poison Boss Threshold Tuning',
        detail:
          'Slightly smoothed Act 5–6 boss bleed threshold scaling so Duelist and Warrior bleed setups maintain consistent uptime without requiring top-tier uniques.',
        impactLevel: 'Buff',
        affectedClasses: ['Duelist', 'Warrior', 'Shadow'],
      },
      {
        category: 'Ailments & Combat',
        headline: 'Dodge-Roll Cancel Window Refined',
        detail:
          'Fixed edge cases where channeling spells or crossbow reloads slightly delayed dodge-roll activation during The Beast’s cataclysm shockwaves.',
        impactLevel: 'QoL',
        affectedClasses: ['Mercenary', 'Sorceress', 'Witch'],
      },
    ],
  },
  {
    version: '1.0.0',
    title: 'Full Release — Conquerors of Wraeclast',
    releaseDate: '2026-12-11',
    badge: 'Major Release',
    tldr:
      'Path of Exile 2 exits Early Access as a free-to-play full release! Adds Acts 5 & 6 (completing the 6-Act campaign), Shadow & Duelist classes (10 classes / 26 Ascendancies), Swords & Daggers, a massive Passive Tree & Ailment rework, the 75-point Atlas Tree, and native Mac support.',
    changes: [
      {
        category: 'Campaign',
        headline: 'Full 6-Act Campaign Complete (Acts 5 & 6 Added, Interludes Removed)',
        detail:
          'Journey back to a devastated Oriath in Act 5 (The Hideaway) and confront The Beast in Act 6 (All That Remains) across 24 new areas and 18 unique bosses. Old temporary Interludes removed and permanent rewards consolidated into 24 Passive Points and 100 Spirit across Acts 1–6.',
        impactLevel: 'Major',
      },
      {
        category: 'Classes & Skills',
        headline: 'Two New Classes: The Shadow & The Duelist (10 Classes / 26 Ascendancies)',
        detail:
          'Introduces The Shadow (Assassin, Infiltrator) wielding Daggers & Traps, and The Duelist (Knight, Master at Arms) wielding Swords & tactical martial stances.',
        impactLevel: 'Major',
        affectedClasses: ['Shadow', 'Duelist'],
      },
      {
        category: 'Passive Tree',
        headline: 'Complete Passive Skill Tree Rework + Free Full Respec',
        detail:
          'All existing characters receive a free Passive Tree respec. Generic critical chance and automated ailment nodes were pruned from highway travel paths and concentrated into dedicated weapon & archetype clusters.',
        impactLevel: 'Rework',
        affectedClasses: [
          'Ranger',
          'Mercenary',
          'Warrior',
          'Monk',
          'Witch',
          'Sorceress',
          'Huntress',
          'Druid',
          'Shadow',
          'Duelist',
        ],
      },
      {
        category: 'Ailments & Combat',
        headline: 'Major Ailment Overhaul: 4s Poison, 5s Ignite, Stronger Bleed',
        detail:
          'Poison base duration standardized to 4 seconds; Ignite base duration standardized to 5 seconds; Bleeding hits significantly harder per stack. Dodge-roll mechanics refined for late-game boss responsiveness.',
        impactLevel: 'Rework',
        affectedClasses: ['Shadow', 'Duelist', 'Warrior', 'Druid', 'Sorceress', 'Witch'],
      },
      {
        category: 'Endgame & Atlas',
        headline: '75-Point Atlas Tree & Conquerors of Wraeclast Challenge League',
        detail:
          'Massive 75-point Atlas Passive Tree expansion featuring Conqueror Citadels, enhanced Precursor Tower Tablet synergy, and refreshed Pinnacle progression.',
        impactLevel: 'Major',
      },
      {
        category: 'QoL & Bugfixes',
        headline: 'Free-to-Play Launch, Native Mac Client, Active Pause & Couch Co-Op',
        detail:
          'Transitioned to Free-to-Play across Steam, Standalone, Epic, PS5, Xbox Series X|S, and native macOS, alongside expanded controller support and active pause.',
        impactLevel: 'Major',
      },
    ],
  },
  {
    version: '0.4.0',
    title: 'The Karui Horizon (Act 4 & Druid Launch)',
    releaseDate: '2026-06-18',
    badge: 'Archive',
    tldr:
      'Introduced Act 4 Kingsmarch archipelago sailing, The Druid (Shaman & Oracle) shapeshifting class, Eye of Hinekora permanent Mana blessing, and Karui Tattoos.',
    changes: [
      {
        category: 'Campaign',
        headline: 'Act 4 Kingsmarch & Non-Linear Island Sailing',
        detail:
          'Players can chart and clear Karui islands in flexible order, earning Navali’s +5% Max Mana blessing and permanent Ancestral Tattoos.',
        impactLevel: 'Major',
      },
      {
        category: 'Classes & Skills',
        headline: 'The Druid Joins Wraeclast (Shaman & Oracle)',
        detail:
          'Added Bear/Wolf seamless shapeshifting skills and primal storm spell synergies.',
        impactLevel: 'Major',
        affectedClasses: ['Druid'],
      },
    ],
  },
  {
    version: '0.2.0',
    title: 'Dawn of the Hunt (Huntress & Atlas Overhaul)',
    releaseDate: '2025-04-04',
    badge: 'Archive',
    tldr:
      'Introduced The Huntress (Amazon, Ritualist, Spirit Walker) with Spears & Bucklers, Rogue Exiles, Azmerian Wisps, and 100+ new Support Gems.',
    changes: [
      {
        category: 'Classes & Skills',
        headline: 'The Huntress & Spear/Buckler Combat',
        detail:
          'Launched Spear parrying, Frenzy-empowered throws, and new Ascendancies for Warrior (Smith of Kitava), Mercenary (Tactician), and Witch (Lich).',
        impactLevel: 'Major',
        affectedClasses: ['Huntress', 'Warrior', 'Mercenary', 'Witch'],
      },
    ],
  },
];
