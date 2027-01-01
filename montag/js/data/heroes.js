// PROJECT MONTAG — playable hero data (3-hero tag party)
// Models: KayKit Character Pack: Adventurers (CC0) — Knight / Mage / Rogue (Ranger)
// Weapons are already embedded inside each handslot of the character GLB — we just toggle visibility.

export const HEROES = [
  {
    id: 'knight', model: 'Knight', roleKey: 'role.knight', color: '#ffb347', glow: 0xffb347,
    hp: 1500, atk: 132, def: 0.12, speed: 6.4, crit: 0.15, critDmg: 1.65,
    radius: 0.62,
    show: ['2H_Sword'],
    hide: ['1H_Sword', '1H_Sword_Offhand', 'Badge_Shield', 'Rectangle_Shield', 'Round_Shield', 'Spike_Shield'],
    anim: { idle: 'Idle', run: 'Running_A', walk: 'Walking_A', dodge: 'Dodge_Forward', hit: 'Hit_A', death: 'Death_A' },
    basic: {
      type: 'melee', range: 3.1, arc: 2.15, lunge: 0.55,
      combo: [
        { anim: '2H_Melee_Attack_Chop',  dur: 0.44, hitAt: 0.20, mult: 1.00 },
        { anim: '2H_Melee_Attack_Slice', dur: 0.46, hitAt: 0.21, mult: 1.15 },
        { anim: '2H_Melee_Attack_Spin',  dur: 0.64, hitAt: 0.28, mult: 1.70, knock: 3.6, arc: 6.3, range: 3.4 },
      ],
    },
    skills: ['knight_s1', 'knight_s2'],
    tagSkill: 'knight_tag',
  },
  {
    id: 'mage', model: 'Mage', roleKey: 'role.mage', color: '#8fd8ff', glow: 0x7fe3ff,
    hp: 1050, atk: 148, def: 0.06, speed: 6.0, crit: 0.16, critDmg: 1.6,
    radius: 0.58,
    portrait: { cyFrac: 0.74, distF: 1.50 }, // Phase-1 framing: the hat tip was clipping at the frame top
    show: ['2H_Staff'],
    hide: ['1H_Wand', 'Spellbook', 'Spellbook_open'],
    anim: { idle: 'Idle', run: 'Running_A', walk: 'Walking_A', dodge: 'Dodge_Forward', hit: 'Hit_A', death: 'Death_A' },
    basic: {
      type: 'projectile', range: 10.5, lunge: 0,
      combo: [
        { anim: 'Spellcast_Shoot', dur: 0.42, hitAt: 0.16, mult: 0.95, proj: { speed: 21, radius: 0.34, color: 0x8fd8ff } },
        { anim: 'Spellcast_Shoot', dur: 0.42, hitAt: 0.16, mult: 1.00, proj: { speed: 21, radius: 0.34, color: 0x8fd8ff } },
        { anim: 'Spellcast_Shoot', dur: 0.5,  hitAt: 0.2,  mult: 1.45, proj: { speed: 23, radius: 0.46, color: 0xb98aff } },
      ],
    },
    skills: ['mage_s1', 'mage_s2'],
    tagSkill: 'mage_tag',
  },
  {
    id: 'ranger', model: 'Rogue', roleKey: 'role.ranger', color: '#9cff8a', glow: 0x9cff8a,
    hp: 1150, atk: 138, def: 0.08, speed: 6.8, crit: 0.22, critDmg: 1.7,
    radius: 0.58,
    show: ['1H_Crossbow'],
    hide: ['2H_Crossbow', 'Knife', 'Throwable', 'Knife_Offhand'],
    anim: { idle: 'Idle', run: 'Running_A', walk: 'Walking_A', dodge: 'Dodge_Forward', hit: 'Hit_A', death: 'Death_A' },
    basic: {
      type: 'projectile', range: 11.5, lunge: 0,
      combo: [
        { anim: '1H_Ranged_Shoot', dur: 0.34, hitAt: 0.12, mult: 0.88, proj: { speed: 27, radius: 0.28, color: 0xd9ff9a } },
        { anim: '1H_Ranged_Shoot', dur: 0.34, hitAt: 0.12, mult: 0.94, proj: { speed: 27, radius: 0.28, color: 0xd9ff9a } },
        { anim: '1H_Ranged_Shoot', dur: 0.42, hitAt: 0.14, mult: 1.35, proj: { speed: 30, radius: 0.4, color: 0x9cff8a, pierce: 1 } },
      ],
    },
    skills: ['ranger_s1', 'ranger_s2'],
    tagSkill: 'ranger_tag',
  },
];

export const HERO_BY_ID = Object.fromEntries(HEROES.map(h => [h.id, h]));
