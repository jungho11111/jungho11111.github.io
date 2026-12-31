// PROJECT MONTAG — stage / wave / enemy / boss definitions
// Enemy models: KayKit Character Pack: Skeletons (CC0) — Skeleton_Warrior / Skeleton_Rogue / Skeleton_Mage
// Weapons: Skeleton_{Blade,Axe,Crossbow,Staff}.gltf from the same CC0 pack, attached to handslot.r

const WEAPON_HAND = { pos: [0, 0.0333, 0], rotY: Math.PI };
const WEAPON_CROSSBOW = { pos: [-0.1046, -0.0104, 0], rotY: Math.PI / 2 };
const WEAPON_STAFF = { pos: [0, 0, 0], rotY: Math.PI };

export const ENEMY_TYPES = {
  melee: {
    id: 'melee', model: 'Skeleton_Warrior', weapon: 'Skeleton_Blade', weaponT: WEAPON_HAND,
    hp: 380, atk: 74, def: 0.05, speed: 4.2, radius: 0.68, scale: 1.0, aggro: 99,
    anim: { idle: 'Idle', run: 'Running_A', attack: '1H_Melee_Attack_Chop', hit: 'Hit_A', death: 'Death_A' },
    attack: { kind: 'melee', dur: 0.9, hitAt: 0.46, range: 3.0, arc: 2.1, cd: 1.55, mult: 1.0, windup: true },
    color: 0xffffff,
  },
  ranged: {
    id: 'ranged', model: 'Skeleton_Rogue', weapon: 'Skeleton_Crossbow', weaponT: WEAPON_CROSSBOW,
    hp: 280, atk: 60, def: 0.03, speed: 3.8, radius: 0.62, scale: 1.0, aggro: 99, keep: 7.2, attackRange: 9.5,
    anim: { idle: 'Idle', run: 'Running_A', attack: '1H_Ranged_Shoot', hit: 'Hit_A', death: 'Death_A' },
    attack: { kind: 'projectile', dur: 1.0, hitAt: 0.46, cd: 2.1, mult: 1.0, proj: { speed: 14, radius: 0.3, color: 0xff8a5c }, windup: true, range: 9.5 },
    color: 0xffffff,
  },
  caster: {
    id: 'caster', model: 'Skeleton_Mage', weapon: 'Skeleton_Staff', weaponT: WEAPON_STAFF,
    hp: 320, atk: 82, def: 0.03, speed: 3.3, radius: 0.62, scale: 1.0, aggro: 99, keep: 7.8, attackRange: 10.0,
    anim: { idle: 'Idle', run: 'Running_A', attack: 'Spellcast_Raise', hit: 'Hit_A', death: 'Death_A' },
    attack: { kind: 'aoe', dur: 1.15, hitAt: 0.55, cd: 2.9, mult: 1.0, aoeRadius: 2.4, aoeDelay: 0.55, windup: true, range: 10.0 },
    color: 0xffffff,
  },
  boss: {
    id: 'boss', model: 'Skeleton_Warrior', weapon: 'Skeleton_Axe', weaponT: WEAPON_HAND,
    hp: 4200, atk: 190, def: 0.12, speed: 3.2, radius: 1.55, scale: 1.85, aggro: 99,
    tint: 0xff6a55, tintEmissive: 0x2a0503,
    anim: { idle: 'Idle', run: 'Running_A', attack: '2H_Melee_Attack_Chop', slam: '2H_Melee_Attack_Spin', cast: 'Spellcast_Raise', hit: 'Hit_A', death: 'Death_A' },
    patterns: [
      { kind: 'slam',     dur: 1.15, hitAt: 0.72, radius: 4.9, atSelf: true,  mult: 1.0,  cd: 1.5 },
      { kind: 'shockwave',dur: 0.95, hitAt: 0.62, radius: 3.1, atSelf: false, mult: 0.8,  cd: 1.4, count: 3, gap: 0.32 },
      { kind: 'cleave',   dur: 1.0,  hitAt: 0.64, radius: 3.9, atSelf: false, offset: 3.4, mult: 0.95, cd: 1.5 },
    ],
    color: '#ff6a55',
  },
};

// 3 waves (skeleton melee / ranged / caster) → boss
export const STAGE_TEMPLATES = [
  {
    waves: [
      [{ type: 'melee', n: 3 }],
      [{ type: 'melee', n: 2 }, { type: 'ranged', n: 2 }],
      [{ type: 'melee', n: 3 }, { type: 'ranged', n: 1 }, { type: 'caster', n: 1 }],
    ],
    boss: { type: 'boss' },
  },
];

export function getStage(n) {
  const tpl = STAGE_TEMPLATES[(n - 1) % STAGE_TEMPLATES.length];
  const loop = Math.floor((n - 1) / STAGE_TEMPLATES.length);
  return {
    number: n,
    hpMul: 1 + 0.4 * (n - 1),
    atkMul: 1 + 0.2 * (n - 1) + 0.15 * loop,
    waves: tpl.waves,
    boss: tpl.boss,
  };
}
