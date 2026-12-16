import type { AscendancyName, PoeClassName } from '../types/poe2';

export interface ClassMeta {
  name: PoeClassName;
  attributes: string;
  signatureWeapons: string;
  newbieRating: 'Great for Newbies' | 'Balanced' | 'Technical';
  identity: string;
  ascendancies: AscendancyName[];
}

export const POE2_CLASSES: ClassMeta[] = [
  {
    name: 'Ranger',
    attributes: 'Dexterity',
    signatureWeapons: 'Bows & Quivers',
    newbieRating: 'Great for Newbies',
    identity: 'Agile ranged sharpshooter who moves while firing, freezes or shocks packs from safety, and excels at fast campaign clears.',
    ascendancies: ['Deadeye', 'Pathfinder'],
  },
  {
    name: 'Mercenary',
    attributes: 'Strength / Dexterity',
    signatureWeapons: 'Crossbows & Grenades',
    newbieRating: 'Great for Newbies',
    identity: 'Tactical ammo-swapping gunner blending shotgun bolts, piercing rounds, and explosive grenades with twin-stick precision.',
    ascendancies: ['Witch Hunter', 'Gemling Legionnaire', 'Tactician'],
  },
  {
    name: 'Warrior',
    attributes: 'Strength',
    signatureWeapons: 'Maces, Shields & Slams',
    newbieRating: 'Balanced',
    identity: 'Heavy armoured juggernaut specializing in active shield blocking, heavy stun combos, warcries, and earth-shattering slams.',
    ascendancies: ['Titan', 'Warbringer', 'Smith of Kitava'],
  },
  {
    name: 'Monk',
    attributes: 'Dexterity / Intelligence',
    signatureWeapons: 'Quarterstaves',
    newbieRating: 'Balanced',
    identity: 'High-tempo elemental martial artist weaving Power Charges, Tempest Bells, and dash-strikes with Evasion + Energy Shield.',
    ascendancies: ['Invoker', 'Acolyte of Chayula', 'Martial Artist'],
  },
  {
    name: 'Witch',
    attributes: 'Intelligence',
    signatureWeapons: 'Sceptres, Wands & Minions',
    newbieRating: 'Great for Newbies',
    identity: 'Occult commander raising skeletal armies, casting curses, and channeling chaos or fire magic while minions soak boss aggro.',
    ascendancies: ['Infernalist', 'Blood Mage', 'Lich'],
  },
  {
    name: 'Sorceress',
    attributes: 'Intelligence',
    signatureWeapons: 'Staves & Elemental Wands',
    newbieRating: 'Great for Newbies',
    identity: 'Pure elemental arcanist chaining Lightning, Cold, and Fire synergies like Spark + Flame Wall or Comet Freeze shatter.',
    ascendancies: ['Stormweaver', 'Chronomancer', 'Disciple'],
  },
  {
    name: 'Huntress',
    attributes: 'Dexterity',
    signatureWeapons: 'Spears & Bucklers',
    newbieRating: 'Balanced',
    identity: 'Fluid skirmisher alternating between buckler parries, spear lunges, and mid-range elemental spear throws.',
    ascendancies: ['Amazon', 'Ritualist', 'Spirit Walker'],
  },
  {
    name: 'Druid',
    attributes: 'Strength / Intelligence',
    signatureWeapons: 'Shapeshifting & Talismans',
    newbieRating: 'Balanced',
    identity: 'Primal caster seamlessly shifting between Bear/Wolf forms and storm-summoning spellcraft for hybrid tankiness.',
    ascendancies: ['Shaman', 'Oracle'],
  },
  {
    name: 'Shadow',
    attributes: 'Dexterity / Intelligence',
    signatureWeapons: 'Daggers & Traps (New in 1.0)',
    newbieRating: 'Technical',
    identity: 'Introduced in 1.0: lethal ambush specialist combining fast dagger strikes, 4-second Poison stacks, and explosive traps.',
    ascendancies: ['Assassin', 'Infiltrator'],
  },
  {
    name: 'Duelist',
    attributes: 'Strength / Dexterity',
    signatureWeapons: 'Swords & Dual-Wield (New in 1.0)',
    newbieRating: 'Great for Newbies',
    identity: 'Introduced in 1.0: disciplined swordmaster blending crisp parry-ripostes, heavy 1.0 Bleed scaling, and relentless attack speed.',
    ascendancies: ['Knight', 'Master at Arms'],
  },
];

export function getAscendanciesForClass(className: PoeClassName): AscendancyName[] {
  const found = POE2_CLASSES.find((c) => c.name === className);
  return found ? ['None', ...found.ascendancies] : ['None'];
}
