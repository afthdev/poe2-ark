import type { BuildGuide } from '../types/poe2';

export const BUILD_GUIDES: BuildGuide[] = [
  {
    id: 'build_deadeye_lightning_arrow',
    title: 'Stormcaller Lightning Arrow & Rod',
    className: 'Ranger',
    ascendancy: 'Deadeye',
    difficulty: 'Newbie Friendly',
    budget: 'Zero Currency / SSF',
    playstyleTags: ['Ranged', 'Fast Clear', 'Boss Melter', '1.0 League Starter'],
    patchTag: '1.0.0c Verified',
    summary:
      'The smoothest zero-to-hero build in Path of Exile 2. Fire Lightning Rods at bosses, then detonate them rapidly with Lightning Arrow for screen-wide chain lightning while sprinting around mechanics.',
    whyPlayThis:
      'High movement speed from Tailwind makes dodging Act bosses effortless for new players, and the 2-button Rod + Arrow combo melts bosses even on cheap ground-loot bows.',
    ascendancyOrder: [
      '1st Trial: Gathering Winds (Tailwind — massive movement & attack speed)',
      '2nd Trial: Endless Munitions (+1 Additional Projectile for free)',
      '3rd Trial: Wind Ward (huge damage reduction while Tailwind stacks are active)',
      '4th Trial: Point Blank / Far Shot (scales boss burst by 20%+)',
    ],
    passivePriorities: [
      'Early (Lv 1–25): Projectile Damage, Attack Speed, and Lightning Damage near Ranger start.',
      'Mid (Lv 26–50): Evasion + Movement Speed nodes, Shock Magnitude, and Bow Damage.',
      'Late (Lv 51+): Lucky Lightning Damage, Electrocute/Shock scaling, and Tailwind/Evasion deflection layers.',
    ],
    skillProgression: [
      {
        stageLabel: 'Acts 1–2 (Early Campaign)',
        levelRange: 'Lv 1 – 32',
        primarySkill: 'Lightning Arrow',
        supports: ['Martial Tempo', 'Lightning Infusion', 'Scattershot (on Rod)'],
        secondarySkill: 'Lightning Rod (place 4–6 rods under bosses, then shoot Lightning Arrow!)',
        spiritAuras: ['Herald of Thunder (30 Spirit)'],
        notes: 'Never forget to drop Lightning Rods on bosses—Lightning Arrow alone is for clearing packs; Rod detonation is your boss killer.',
      },
      {
        stageLabel: 'Acts 3–4 (Mid Campaign)',
        levelRange: 'Lv 33 – 52',
        primarySkill: 'Lightning Arrow',
        supports: ['Martial Tempo', 'Primal Armament', 'Lightning Infusion', 'Fork'],
        secondarySkill: 'Orb of Storms + Lightning Rod + Voltaic Mark',
        spiritAuras: ['Herald of Thunder (30)', 'Wind Dancer (30)'],
        notes: 'Once you grab +30 Spirit from Ignagduk in Act 3, turn on Wind Dancer for huge evasion & knockback protection.',
      },
      {
        stageLabel: 'Acts 5–6 & Endgame Atlas',
        levelRange: 'Lv 53 – 100',
        primarySkill: 'Lightning Arrow / Magnetic Salvo',
        supports: ['Martial Tempo', 'Primal Armament', 'Innervate', 'Lightning Penetration', 'Ambush'],
        secondarySkill: 'Cast on Shock + Ball Lightning + Lightning Rod',
        spiritAuras: ['Herald of Thunder', 'Wind Dancer', 'Cast on Shock (with 100 Spirit)'],
        notes: 'After Act 5 Blighted Crypt (+40 Spirit), trigger Ball Lightning automatically on Shock for effortless T15 Waystone clear.',
      },
    ],
    gearPriorities: [
      {
        slot: 'Bow (Highest Priority!)',
        priorityStats: ['High Physical DPS or Flat Lightning Damage', '% Increased Physical/Elemental Damage', 'Attack Speed'],
        newbieTip: 'Your bow IS your damage. Upgrade your bow base every 8–10 levels using vendors, gambling, or crafting orbs.',
      },
      {
        slot: 'Quiver',
        priorityStats: ['+1–2 Level of Projectile Skills', 'Flat Lightning/Physical Damage to Attacks', 'Attack Speed', 'Dexterity'],
        newbieTip: 'A good quiver gives 30%+ of your total DPS—always check blue/yellow quivers on the ground.',
      },
      {
        slot: 'Boots & Armour',
        priorityStats: ['20–35% Movement Speed (Boots)', 'Maximum Life', 'Fire / Cold / Lightning Resistances', 'High Evasion'],
        newbieTip: 'Never drop below 20% Movement Speed on boots after Act 2.',
      },
    ],
    commonPitfalls: [
      'Forgetting to place Lightning Rods on bosses (causes slow boss kills).',
      'Keeping an Act 1 bow in Act 3—replace your weapon frequently!',
      'Ignoring resistances because you are ranged—a single stray Jamanra bolt will still one-shot you.',
    ],
  },
  {
    id: 'build_shadow_venom_daggers',
    title: 'Nightblade Venom Daggers & Explosive Traps',
    className: 'Shadow',
    ascendancy: 'Assassin',
    difficulty: 'Intermediate',
    budget: 'Budget Friendly',
    playstyleTags: ['New 1.0 Class', 'Daggers', '4s Poison', 'High Crit'],
    patchTag: '1.0.0 New Meta',
    summary:
      'Built specifically for the 1.0 Shadow launch! Stack high-magnitude 4-second Poisons with rapid dual-dagger ambushes and finish bosses with Crit-scaled Explosive Traps.',
    whyPlayThis:
      'Take full advantage of Patch 1.0’s standardized 4-second Poison rework and Dagger weapon class—fast mobility, lethal single-target burst, and buttery Evasion + Energy Shield layering.',
    ascendancyOrder: [
      '1st Trial: Deadly Ambush (base critical strike chance on full/low life targets)',
      '2nd Trial: Toxic Delivery (critical strikes inflict double-magnitude Poison)',
      '3rd Trial: Shadow Step (stealth phasing & evade boost after dodge-roll)',
      '4th Trial: Noxious Catalyst (poison spreads on kill + extra max Poison stacks)',
    ],
    passivePriorities: [
      'Early: Dagger Attack Speed, Chaos/Poison Magnitude, and Evasion/ES hybrid nodes.',
      'Mid: Maximum Poison Stacks (+1–2 stacks) and Trap Trigger Area.',
      'Late: Critical Damage Bonus (post-1.0 tree rework focuses crit on dagger & assassin clusters!).',
    ],
    skillProgression: [
      {
        stageLabel: 'Acts 1–2',
        levelRange: 'Lv 1 – 32',
        primarySkill: 'Viper Lash (Dagger)',
        supports: ['Deadly Poison', 'Martial Tempo', 'Comorbidity'],
        secondarySkill: 'Shrapnel Trap (throw at choke points and boss feet)',
        spiritAuras: ['Herald of Plague (30 Spirit)'],
        notes: 'Herald of Plague spreads your highest Poison stack to nearby enemies on death—instant pack clearing.',
      },
      {
        stageLabel: 'Acts 3–5',
        levelRange: 'Lv 33 – 60',
        primarySkill: 'Venomous Flurry',
        supports: ['Deadly Poison', 'Comorbidity', 'Swift Affliction', 'Critical Strike'],
        secondarySkill: 'Detonating Venom Trap + Despair Curse',
        spiritAuras: ['Herald of Plague (30)', 'Ghost Dance (30)'],
        notes: 'Ghost Dance recovers Energy Shield every time you get hit, pairing perfectly with Shadow’s Evasion/ES gear.',
      },
      {
        stageLabel: 'Act 6 & Endgame',
        levelRange: 'Lv 61 – 100',
        primarySkill: 'Nightblade Ambush / Venomous Flurry',
        supports: ['Deadly Poison', 'Comorbidity', 'Chaos Mastery', 'Inevitability', 'Bursting Plague'],
        secondarySkill: 'Explosive Venom Trap + Despair + Withering Presence',
        spiritAuras: ['Herald of Plague', 'Ghost Dance', 'Withering Presence (100 Spirit)'],
        notes: 'Maintain maximum Wither stacks on Pinnacle bosses for up to +50% more Chaos/Poison damage.',
      },
    ],
    gearPriorities: [
      {
        slot: 'Daggers (Dual Wield)',
        priorityStats: ['High Physical + Chaos Damage', 'Base Critical Strike Chance', 'Attack Speed', '+Level of Melee/Dagger Skills'],
        newbieTip: 'Poison damage scales from the base Physical + Chaos hit of your dagger—high base hit = huge poison!',
      },
      {
        slot: 'Body & Helmet',
        priorityStats: ['Hybrid Evasion + Energy Shield', 'Maximum Life', 'Elemental & Chaos Resistances'],
        newbieTip: 'Keep at least 400+ Energy Shield alongside Life so Ghost Dance actually heals you.',
      },
    ],
    commonPitfalls: [
      'Stacking Elemental Damage on Poison weapons (Elemental damage does NOT contribute to Poison by default!).',
      'Forgetting Despair Curse on bosses—it alone boosts Poison DPS by ~25–30%.',
    ],
  },
  {
    id: 'build_duelist_crimson_knight',
    title: 'Crimson Riposte Bleed Swordmaster',
    className: 'Duelist',
    ascendancy: 'Knight',
    difficulty: 'Newbie Friendly',
    budget: 'Zero Currency / SSF',
    playstyleTags: ['New 1.0 Class', 'Swords', '1.0 Heavy Bleed', 'Tanky Melee'],
    patchTag: '1.0.0 New Meta',
    summary:
      'Harness the 1.0 Duelist and buffed Bleeding rework! Carve through packs with wide sword cleaves, trigger massive Bleeds that melt moving bosses, and shrug off hits with Armour + Block.',
    whyPlayThis:
      'Patch 1.0 significantly buffed Bleed damage while introducing Swords and Duelist—making this one of the sturdiest, most satisfying melee league starters.',
    ascendancyOrder: [
      '1st Trial: Steel Tempo (Sword Attack Speed + Parry Stagger)',
      '2nd Trial: Arterial Rend (Aggravated Bleeds count enemies as always moving!)',
      '3rd Trial: Bulwark Stance (Armour applies partially to Elemental hits + Block)',
      '4th Trial: Blade Mastery (Massive Physical Sword Crit & Impale finisher)',
    ],
    passivePriorities: [
      'Early: Sword Physical Damage, Chance to Bleed, and Life/Armour.',
      'Mid: Bleed Magnitude, Aggravate Bleeding on hit, and Leech.',
      'Late: Armour + Evasion Iron Reflexes or Shield Block cap for T15 Waystones.',
    ],
    skillProgression: [
      {
        stageLabel: 'Acts 1–3',
        levelRange: 'Lv 1 – 44',
        primarySkill: 'Sunder Cleave / Lacerate Sword',
        supports: ['Lacerate', 'Brutality', 'Martial Tempo'],
        secondarySkill: 'Riposte Guard + Vulnerability Curse',
        spiritAuras: ['Herald of Blood (30 Spirit)', 'Scavenged Plating (30 Spirit)'],
        notes: 'Apply one huge heavy Bleed on bosses, then focus on dodging—your Bleed keeps ticking while you roll safely!',
      },
      {
        stageLabel: 'Acts 4–6 & Endgame',
        levelRange: 'Lv 45 – 100',
        primarySkill: 'Crimson Tempest (Sword)',
        supports: ['Brutality', 'Deep Cuts', 'Heft', 'Close Combat', 'Bloodlust'],
        secondarySkill: 'Bloodhound’s Mark + Ancestral Warcry + Vulnerability',
        spiritAuras: ['Herald of Blood', 'Overwhelming Presence', 'Time of Need (100 Spirit)'],
        notes: 'Exert your heaviest Bleed strike with Warcry + Heft support to apply a colossal bleed tick.',
      },
    ],
    gearPriorities: [
      {
        slot: 'One-Handed Sword + Shield (or Two-Handed Greatsword)',
        priorityStats: ['High Physical DPS (Flat Phys + % Phys)', 'Attack Speed', 'Chance to Bleed'],
        newbieTip: 'Because Brutality support prevents Elemental damage, focus 100% on pure Physical DPS swords!',
      },
      {
        slot: 'Rings & Gloves',
        priorityStats: ['Added Physical Damage to Attacks', 'Life Leech', 'Maximum Life', 'Resistances'],
        newbieTip: 'Physical Attack Life Leech on a single ring solves sustain for the entire campaign.',
      },
    ],
    commonPitfalls: [
      'Using elemental damage supports alongside Brutality (Brutality zeros out elemental damage!).',
      'Standing still trading hits with bosses instead of applying a big Bleed and repositioning.',
    ],
  },
  {
    id: 'build_sorceress_spark_stormweaver',
    title: 'Archmage Spark & Flame Wall Stormweaver',
    className: 'Sorceress',
    ascendancy: 'Stormweaver',
    difficulty: 'Newbie Friendly',
    budget: 'Zero Currency / SSF',
    playstyleTags: ['Spellcaster', 'Screen Clear', 'Mana Stacking', 'Safe'],
    patchTag: '1.0.0c Verified',
    summary:
      'Flood rooms with ricocheting Lightning Sparks boosted through Flame Wall while scaling huge Mana + Energy Shield defense.',
    whyPlayThis:
      'Zero aiming stress—Spark bounces off dungeon walls to kill monsters around corners while you stay completely safe.',
    ascendancyOrder: [
      '1st Trial: Constant Gale (Arcane Surge permanently active)',
      '2nd Trial: Force of Will (Arcane Surge scales with Maximum Mana)',
      '3rd Trial: Strike Twice (apply TWO Shocks to bosses for huge damage multiplier)',
      '4th Trial: Tempest Caller (Elemental Storms on Crit)',
    ],
    passivePriorities: [
      'Early: Spell Damage, Cast Speed, Mana Regeneration, and Energy Shield.',
      'Mid: Maximum Mana, Projectile Speed (makes Sparks travel farther and hit more!), and Shock Magnitude.',
      'Late: Eldritch Battery / Mind Over Matter + Archmage mana scaling.',
    ],
    skillProgression: [
      {
        stageLabel: 'Acts 1–3',
        levelRange: 'Lv 1 – 44',
        primarySkill: 'Spark',
        supports: ['Arcane Tempo', 'Acceleration', 'Pierce'],
        secondarySkill: 'Flame Wall + Orb of Storms + Conductivity Curse',
        spiritAuras: ['Raging Spirits (30 Spirit) or Arctic Armour'],
        notes: 'Always cast Flame Wall in front of you and fire Spark *through* it—every Spark gains bonus Fire damage!',
      },
      {
        stageLabel: 'Acts 4–6 & Endgame',
        levelRange: 'Lv 45 – 100',
        primarySkill: 'Spark',
        supports: ['Arcane Tempo', 'Acceleration', 'Inspiration', 'Lightning Mastery', 'Controlled Destruction'],
        secondarySkill: 'Mana Tempest + Sigil of Power + Conductivity',
        spiritAuras: ['Archmage (100 Spirit)'],
        notes: 'Once you hit 100 Spirit in Act 5, Archmage turns your Maximum Mana directly into massive Lightning spell damage.',
      },
    ],
    gearPriorities: [
      {
        slot: 'Wand / Staff & Focus',
        priorityStats: ['+2–4 Level of Lightning Spell Skills', 'Spell Damage', 'Maximum Mana', 'Cast Speed'],
        newbieTip: '+Level of Lightning Spell Skills is the single strongest stat on caster weapons.',
      },
      {
        slot: 'Amulet & Rings',
        priorityStats: ['Maximum Mana', 'Mana Regeneration Rate', 'Resistances', 'Energy Shield'],
        newbieTip: 'Grab Navali’s +5% Max Mana in Act 4—it directly boosts both your offense and defense!',
      },
    ],
    commonPitfalls: [
      'Switching to Mind Over Matter before having high Mana Regeneration (will leave you unable to cast).',
      'Forgetting Projectile Speed—slow Sparks barely reach enemies.',
    ],
  },
  {
    id: 'build_witch_infernal_minions',
    title: 'Infernalist Arsonist & Hellhound Army',
    className: 'Witch',
    ascendancy: 'Infernalist',
    difficulty: 'Newbie Friendly',
    budget: 'Zero Currency / SSF',
    playstyleTags: ['Minions', 'Very Safe', 'Boss Tanking', 'Relaxed'],
    patchTag: '1.0.0c Verified',
    summary:
      'Command a fiery legion of Skeletal Arsonists, Flame Wall Raging Spirits, and a loyal Infernal Hound that absorbs 20% of all damage you take.',
    whyPlayThis:
      'The easiest build for brand-new ARPG players! Your minions keep attacking bosses non-stop while you focus 100% on learning boss telegraphs and dodging.',
    ascendancyOrder: [
      '1st Trial: Loyal Hellhound (free fiery tank minion + 20% damage taken redirected to Hound)',
      '2nd Trial: Altered Flesh (converts incoming damage into Fire/Chaos you resist)',
      '3rd Trial: Beidat’s Will (converts Life into extra Maximum Spirit for MORE skeletons!)',
      '4th Trial: Beidat’s Gaze / Hand (extra ES or Mana scaling)',
    ],
    passivePriorities: [
      'Early: Minion Damage, Minion Maximum Life, and Minion Revive Speed.',
      'Mid: Energy Shield, Fire Resistance (cap to 75%+), and Spirit reservation efficiency.',
      'Late: Minion Elemental Resistances and Offering buffs.',
    ],
    skillProgression: [
      {
        stageLabel: 'Acts 1–3',
        levelRange: 'Lv 1 – 44',
        primarySkill: 'Skeletal Arsonist (Spirit Minions)',
        supports: ['Scattershot', 'Martial Tempo', 'Fire Infusion'],
        secondarySkill: 'Flame Wall (triggers Raging Spirits) + Pain Offering + Flammability',
        spiritAuras: ['Raging Spirits (30 Spirit)', 'Remaining Spirit → Skeletal Arsonists + 1 Cleric'],
        notes: 'Always keep at least 1 Skeletal Cleric active—it heals and revives your entire army!',
      },
      {
        stageLabel: 'Acts 4–6 & Endgame',
        levelRange: 'Lv 45 – 100',
        primarySkill: 'Skeletal Arsonist / Frost Mage Army',
        supports: ['Scattershot', 'Martial Tempo', 'Feeding Frenzy', 'Fire Penetration', 'Minion Mastery'],
        secondarySkill: 'Flame Wall + Pain Offering + Flammability Curse',
        spiritAuras: ['Raging Spirits', 'Grim Feast', 'Maximum Skeletal Arsonists'],
        notes: 'Grim Feast doubles your Energy Shield pool during maps by picking up glowing remnants from dead enemies.',
      },
    ],
    gearPriorities: [
      {
        slot: 'Sceptre (Main Hand)',
        priorityStats: ['High Spirit (+140 to +200)', '+Level of Minion Skills', 'Allies in Presence deal % Increased Damage'],
        newbieTip: 'More Spirit on your Sceptre = more Skeletons summoned at once!',
      },
      {
        slot: 'Helmet & Amulet',
        priorityStats: ['+1–2 Level of Minion Skills', 'Spirit (Amulet)', 'Maximum Life & Energy Shield', 'Resistances'],
        newbieTip: 'Every +1 Minion Skill Level scales both skeleton damage AND skeleton HP massively.',
      },
    ],
    commonPitfalls: [
      'Equipping a Wand with Spell Damage thinking it buffs minions—only "Minion Damage" and "Allies in Presence" buff skeletons!',
      'Not keeping 1 Skeletal Cleric to heal your army during boss AoE attacks.',
    ],
  },
  {
    id: 'build_warrior_titan_slams',
    title: 'Earthshatter Titan Warcry Slammer',
    className: 'Warrior',
    ascendancy: 'Titan',
    difficulty: 'Balanced' === 'Balanced' ? 'Intermediate' : 'Newbie Friendly',
    budget: 'Zero Currency / SSF',
    playstyleTags: ['Heavy Slams', 'Stun Lock', 'High Armour', 'Satisfying'],
    patchTag: '1.0.0c Verified',
    summary:
      'Crush Wraeclast with seismic Rolling Slams, Boneshatter explosions, and Hammer of the Gods nukes that stun-lock even endgame bosses.',
    whyPlayThis:
      'Massive single-hit stun potential and 50% stronger Small Passive Nodes from Titan’s Hulking Form make you feel like a walking siege engine.',
    ascendancyOrder: [
      '1st Trial: Crushing Impacts (all hits are Crushing Blows — instant Heavy Stun on primed targets)',
      '2nd Trial: Colossal Capacity (extra inventory chest!) → Hulking Form (+50% effect of all small passive nodes!)',
      '3rd Trial: Surprising Strength (+40% more damage against Heavy Stunned bosses)',
      '4th Trial: Stone Skin (+50% more Armour from Body Armour)',
    ],
    passivePriorities: [
      'Early: Two-Handed Mace Damage, Stun Buildup, and Life Regeneration.',
      'Mid: Area of Effect, Armour, Fire/Cold/Lightning Res, and Reduced Attack Speed penalty.',
      'Late: Giant’s Blood (lets you wield a Two-Handed Mace in ONE hand + a Tower Shield!).',
    ],
    skillProgression: [
      {
        stageLabel: 'Acts 1–3',
        levelRange: 'Lv 1 – 44',
        primarySkill: 'Rolling Slam → Boneshatter',
        supports: ['Impact Shockwave', 'Brutality', 'Heavy Swing'],
        secondarySkill: 'Infernal Cry + Armour Breaker + Perfect Strike (bosses)',
        spiritAuras: ['Herald of Ash (30 Spirit)', 'Scavenged Plating (30 Spirit)'],
        notes: 'Prime white/blue packs with Rolling Slam, then press Boneshatter once to explode the whole screen!',
      },
      {
        stageLabel: 'Acts 4–6 & Endgame',
        levelRange: 'Lv 45 – 100',
        primarySkill: 'Stampede / Sunder',
        supports: ['Brutality', 'Heft', 'Magnified Effect', 'Fist of War', 'Aftershock'],
        secondarySkill: 'Hammer of the Gods (on Heavy Stunned Boss) + Seismic Cry',
        spiritAuras: ['Herald of Ash', 'Scavenged Plating', 'Overwhelming Presence'],
        notes: 'Drop Hammer of the Gods the moment a boss becomes Heavy Stunned to delete 40%+ of its HP in one hit.',
      },
    ],
    gearPriorities: [
      {
        slot: 'Two-Handed Mace',
        priorityStats: ['Highest Physical DPS possible', '+Level of Melee Skills', 'Stun Buildup'],
        newbieTip: 'Slow hard-hitting maces beat fast light maces for Hammer of the Gods and Sunder.',
      },
      {
        slot: 'Shield (with Giant’s Blood) & Armour',
        priorityStats: ['High Block Chance', 'High Flat Armour', 'Maximum Life', 'Strength'],
        newbieTip: 'Remember you can actively hold Raise Shield to block non-red boss slams for zero damage!',
      },
    ],
    commonPitfalls: [
      'Using slow slams right before a boss windup—always wait for the boss to finish an attack, then slam.',
      'Taking Giant’s Blood before you have enough Strength (triples weapon Strength requirement!).',
    ],
  },
  {
    id: 'build_monk_invoker_ice_strike',
    title: 'Tempest Bell Ice Strike Invoker',
    className: 'Monk',
    ascendancy: 'Invoker',
    difficulty: 'Intermediate',
    budget: 'Budget Friendly',
    playstyleTags: ['Quarterstaff', 'Freeze Lock', 'High DPS', 'Fluid Melee'],
    patchTag: '1.0.0c Verified',
    summary:
      'Dash between enemies with Ice Strike, freeze entire screens into shattering Herald of Ice explosions, and drop Tempest Bell on bosses for absurd combo burst.',
    whyPlayThis:
      'One of the highest single-target DPS combos in PoE 2—freezing bosses skips dangerous phases completely.',
    ascendancyOrder: [
      '1st Trial: I Am the Blizzard (extra Cold damage & Chilled Ground)',
      '2nd Trial: Lead Me Through Grace (gain huge free Spirit from your Body Armour Evasion/ES!)',
      '3rd Trial: Sunder My Enemies (Crits ignore enemy Elemental Resistances)',
      '4th Trial: ...And Protect Me From Harm (Evasion also grants Physical Damage Reduction)',
    ],
    passivePriorities: [
      'Early: Quarterstaff Damage, Attack Speed, Cold Damage, and Freeze Buildup.',
      'Mid: Evasion + Energy Shield nodes and Critical Strike Chance.',
      'Late: Herald scaling, Power Charge generation, and Ghost Dance recovery.',
    ],
    skillProgression: [
      {
        stageLabel: 'Acts 1–3',
        levelRange: 'Lv 1 – 44',
        primarySkill: 'Ice Strike',
        supports: ['Martial Tempo', 'Cold Infusion', 'Crescent/Glaciation'],
        secondarySkill: 'Tempest Bell (build 4 combo hits → drop Bell → hammer Bell for AoE shockwaves!)',
        spiritAuras: ['Herald of Ice (30)', 'Combat Frenzy / Ghost Dance (30)'],
        notes: 'Hitting your own Tempest Bell deals massive shockwave damage AND applies Freeze/Shock to every boss in melee range.',
      },
      {
        stageLabel: 'Acts 4–6 & Endgame',
        levelRange: 'Lv 45 – 100',
        primarySkill: 'Ice Strike + Charged Staff',
        supports: ['Martial Tempo', 'Primal Armament', 'Rageforged', 'Cold Penetration', 'Ice Bite'],
        secondarySkill: 'Tempest Bell + Hand of Chayula (Hypothermia)',
        spiritAuras: ['Herald of Ice', 'Herald of Thunder', 'Ghost Dance', 'Wind Dancer (via Invoker Spirit!)'],
        notes: 'Double Herald (Ice + Thunder) chains explosions across entire T15 screens.',
      },
    ],
    gearPriorities: [
      {
        slot: 'Quarterstaff',
        priorityStats: ['High Physical + Cold/Lightning DPS', 'Attack Speed', 'Critical Strike Chance'],
        newbieTip: 'Ice Strike converts 80% of Physical to Cold, so high Physical DPS Quarterstaves scale massively.',
      },
      {
        slot: 'Body Armour',
        priorityStats: ['Highest Evasion + Energy Shield total possible', 'Life', 'Resistances'],
        newbieTip: 'Because Invoker grants Spirit based on Body Armour Evasion/ES, your chest piece unlocks extra Auras!',
      },
    ],
    commonPitfalls: [
      'Forgetting to drop Tempest Bell on bosses—it doubles or triples your boss DPS.',
      'Neglecting Cold/Lightning resistance early since Monk fights in melee range.',
    ],
  },
  {
    id: 'build_mercenary_witchhunter_grenades',
    title: 'Witchhunter Galvanic & Explosive Grenade Commando',
    className: 'Mercenary',
    ascendancy: 'Witch Hunter',
    difficulty: 'Newbie Friendly',
    budget: 'Zero Currency / SSF',
    playstyleTags: ['Crossbow', 'Grenades', 'Explosions', 'Twin-Stick'],
    patchTag: '1.0.0c Verified',
    summary:
      'Blast packs with shotgun Galvanic Shards, carpet-bomb bosses with Explosive & Gas Grenades, and pop 10% boss HP chunks instantly with Witch Hunter’s Decimating Strike.',
    whyPlayThis:
      'Plays like a punchy action shooter with built-in Sorcery Ward elemental shield and juicy Culling Strike boss finishes.',
    ascendancyOrder: [
      '1st Trial: Pitiless Killer (Culling Strike — instantly execute weakened enemies & bosses)',
      '2nd Trial: Judge, Jury and Executioner (Decimating Strike removes 5–30% HP on first hit!)',
      '3rd Trial: Zealous Inquisition (10% chance for enemies to explode for 100% max life!)',
      '4th Trial: Obsessive Rituals (Sorcery Ward elemental damage barrier)',
    ],
    passivePriorities: [
      'Early: Crossbow Reload Speed, Projectile Damage, and Grenade Cooldown/Fuse duration.',
      'Mid: Area of Effect, Fire/Lightning Damage, and Armour + Evasion.',
      'Late: Two-Handed Crossbow clusters, Movement Speed while firing, and Elemental Penetration.',
    ],
    skillProgression: [
      {
        stageLabel: 'Acts 1–3',
        levelRange: 'Lv 1 – 44',
        primarySkill: 'Galvanic Shards (packs) & Explosive Grenade (bosses)',
        supports: ['Scattershot', 'Fast Forward (shorter fuse!)', 'Martial Tempo'],
        secondarySkill: 'Gas Grenade + Explosive Shot (instantly detonates Gas clouds!)',
        spiritAuras: ['Herald of Ash (30)', 'Wind Dancer (30)'],
        notes: 'Tip: Shoot Explosive Shot into your Gas Grenade cloud for an immediate gigantic fiery detonation!',
      },
      {
        stageLabel: 'Acts 4–6 & Endgame',
        levelRange: 'Lv 45 – 100',
        primarySkill: 'Galvanic Shards / Shockburst Rounds',
        supports: ['Martial Tempo', 'Primal Armament', 'Lightning Infusion', 'Fresh Clip', 'Fork'],
        secondarySkill: 'Voltaic Grenade (Electrocuted stun!) + Explosive Grenade',
        spiritAuras: ['Herald of Thunder', 'Herald of Ash', 'Wind Dancer'],
        notes: 'Voltaic Grenade builds Electrocute—freezing bosses in place for 4 seconds while Shockburst Rounds shred them.',
      },
    ],
    gearPriorities: [
      {
        slot: 'Crossbow',
        priorityStats: ['High Physical + Elemental DPS', '+1 Additional Grenade (Bombard Crossbow)', 'Attack/Reload Speed'],
        newbieTip: 'Look for Bombard Crossbow bases from Act 2 onward—they fire an extra grenade for free!',
      },
      {
        slot: 'Gloves & Boots',
        priorityStats: ['Flat Added Physical/Fire/Lightning Damage', 'Movement Speed', 'Life & Resistances'],
        newbieTip: 'Reload Speed on passive tree & gear makes Mercenary feel twice as responsive.',
      },
    ],
    commonPitfalls: [
      'Not taking Reload Speed nodes early (causes clunky pauses mid-fight).',
      'Waiting for Explosive Grenade timers instead of detonating them immediately with Explosive Shot.',
    ],
  },
  {
    id: 'build_huntress_amazon_spear',
    title: 'Lightning Spear & Parry Amazon',
    className: 'Huntress',
    ascendancy: 'Amazon',
    difficulty: 'Intermediate',
    budget: 'Budget Friendly',
    playstyleTags: ['Spear & Buckler', 'Hybrid Melee/Ranged', 'High Crit'],
    patchTag: '1.0.0c Verified',
    summary:
      'Weave Buckler Parries into Frenzy-empowered Lightning Spear throws that split across entire packs and melt bosses with Amazon’s weakness-targeting Critical Strikes.',
    whyPlayThis:
      'Rewards clean positioning with one of the flashiest ranged-melee hybrid playstyles in PoE 2.',
    ascendancyOrder: [
      '1st Trial: Critical Strike (excess Accuracy converts directly into Critical Strike Chance!)',
      '2nd Trial: Predatory Instinct (reveals rare/boss Weak Points for +50% more damage)',
      '3rd Trial: Elemental Infusion (consume Charges to empower spear throws)',
      '4th Trial: Stalking Panther (doubles Evasion from Gloves/Boots/Helmet)',
    ],
    passivePriorities: [
      'Early: Spear Damage, Accuracy Rating, and Projectile Speed.',
      'Mid: Frenzy Charge generation, Critical Damage Bonus, and Evasion.',
      'Late: Lightning Penetration and Buckler Block/Deflection.',
    ],
    skillProgression: [
      {
        stageLabel: 'Acts 1–3',
        levelRange: 'Lv 1 – 44',
        primarySkill: 'Lightning Spear',
        supports: ['Volt', 'Martial Tempo', 'Lightning Infusion'],
        secondarySkill: 'Parry → Disengage (generates instant Frenzy Charges) + Primal Strikes',
        spiritAuras: ['Herald of Thunder (30)', 'Combat Frenzy (30)'],
        notes: 'Whenever you have a Frenzy Charge, Lightning Spear splits into multiple homing bolts on impact.',
      },
      {
        stageLabel: 'Acts 4–6 & Endgame',
        levelRange: 'Lv 45 – 100',
        primarySkill: 'Lightning Spear (Clear) & Storm Lance (Bosses)',
        supports: ['Volt', 'Primal Armament', 'Fork', 'Innervate', 'Longshot'],
        secondarySkill: 'Sniper’s Mark + Barrage + Disengage',
        spiritAuras: ['Herald of Thunder', 'Combat Frenzy', 'Wind Dancer'],
        notes: 'Stack Accuracy Rating on rings & spear—Amazon turns surplus Accuracy straight into 70%+ Crit Chance.',
      },
    ],
    gearPriorities: [
      {
        slot: 'Spear & Buckler',
        priorityStats: ['High Physical/Lightning DPS', 'Accuracy Rating', 'Critical Strike Chance', 'Block Chance (Buckler)'],
        newbieTip: 'Accuracy is an offensive DPS stat on Amazon—never treat it as a wasted mod!',
      },
    ],
    commonPitfalls: [
      'Throwing un-empowered Lightning Spears without Frenzy Charges—keep Combat Frenzy or Sniper’s Mark rolling.',
    ],
  },
  {
    id: 'build_druid_shaman_stormbear',
    title: 'Tempest Bear & Volcano Shaman',
    className: 'Druid',
    ascendancy: 'Shaman',
    difficulty: 'Newbie Friendly',
    budget: 'Zero Currency / SSF',
    playstyleTags: ['Shapeshift', 'Bear Slam', 'Storm Spells', 'Tanky Hybrid'],
    patchTag: '1.0.0c Verified',
    summary:
      'Drop erupting Volcanoes and Tornadoes in human form, then seamlessly shapeshift into Werebear to slam the ground and trigger fiery shockwaves while absorbing massive hits.',
    whyPlayThis:
      'Effortless 1-click shapeshifting (casting a Bear skill shifts you automatically!) with huge natural Armour + Life.',
    ascendancyOrder: [
      '1st Trial: Primal Conduit (casting Elemental Spells empowers your next Shapeshift Slam)',
      '2nd Trial: Heart of the Grove (huge Life Regeneration & Armour while Shapeshifted)',
      '3rd Trial: Tempest Fury (Bear Slams trigger extra Volcano/Lightning fissures)',
      '4th Trial: Avatar of the Wilds (Elemental Penetration + Ignite/Shock duration synergy)',
    ],
    passivePriorities: [
      'Early: Hybrid Spell + Attack Primal nodes, Fire/Lightning Damage, and Life.',
      'Mid: Armour + Energy Shield, Ignite Magnitude (5s 1.0 Ignite!), and Area of Effect.',
      'Late: Rage generation and Shapeshift Slam damage.',
    ],
    skillProgression: [
      {
        stageLabel: 'Acts 1–3',
        levelRange: 'Lv 1 – 44',
        primarySkill: 'Rampage Bear Slam + Volcano',
        supports: ['Fist of War', 'Fire Infusion', 'Magnified Effect'],
        secondarySkill: 'Furious Maul (builds Rage) + Lightning Storm',
        spiritAuras: ['Herald of Ash (30)', 'Time of Need (30)'],
        notes: 'Drop Volcano under a boss, then slam on top of it as a Bear—every slam causes the Volcano to spew extra molten boulders!',
      },
      {
        stageLabel: 'Acts 4–6 & Endgame',
        levelRange: 'Lv 45 – 100',
        primarySkill: 'Seismic Bear Slam + Erupting Volcano',
        supports: ['Fist of War', 'Primal Armament', 'Fire Penetration', 'Ignition', 'Aftershock'],
        secondarySkill: 'Tornado + Flammability Curse + Furious Maul',
        spiritAuras: ['Herald of Ash', 'Time of Need', 'Overwhelming Presence'],
        notes: 'Patch 1.0 standardized Ignite to 5 seconds—huge Bear Volcano slams leave massive 5-second burns.',
      },
    ],
    gearPriorities: [
      {
        slot: 'Talisman / Primal Staff',
        priorityStats: ['+Level of Primal/Fire Skills', 'High Physical + Fire Damage', 'Area Damage', 'Strength & Intelligence'],
        newbieTip: 'Keep both Strength and Intelligence balanced on rings/amulet so you never miss gem attribute requirements.',
      },
    ],
    commonPitfalls: [
      'Staying purely in Bear form without dropping Volcano first—combining spells + slams doubles your output.',
    ],
  },
];
