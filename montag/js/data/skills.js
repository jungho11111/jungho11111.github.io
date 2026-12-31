// PROJECT MONTAG — skill definitions (role kits + tag entrance skills)
// kind:
//   dash    : lunge forward `dist`, damaging enemies inside `radius` along the path
//   whirl   : spin AoE around hero at `hits` timestamps
//   nova    : instant AoE around hero (optionally freeze/stun + slow)
//   fireball: launch explosive projectile with AoE on impact
//   volley  : fan of arrows (count, spread) launched at `hits`
//   barrage : piercing arrows + self speed buff

export const SKILLS = {
  // ── Knight (Attacker) ─────────────────────────────────────────────
  knight_s1: {
    id: 'knight_s1', cd: 5.0, dur: 0.55, anim: '2H_Melee_Attack_Stab', kind: 'dash',
    dist: 5.4, radius: 2.0, mult: 2.15, hitAt: 0.14, sfx: 'dash', color: 0xffc04d,
  },
  knight_s2: {
    id: 'knight_s2', cd: 8.0, dur: 0.95, anim: '2H_Melee_Attack_Spin', kind: 'whirl',
    radius: 3.5, mult: 1.15, hits: [0.22, 0.44, 0.66], knock: 2.0, sfx: 'whirl', color: 0xffc04d,
  },
  knight_tag: {
    id: 'knight_tag', cd: 0, dur: 0.6, anim: '2H_Melee_Attack_Slice', kind: 'dash',
    dist: 5.2, radius: 2.2, mult: 2.0, hitAt: 0.16, sfx: 'dash', color: 0xffd257, isTag: true,
  },

  // ── Mage (Magic) ──────────────────────────────────────────────────
  mage_s1: {
    id: 'mage_s1', cd: 5.5, dur: 0.56, anim: 'Spellcast_Raise', kind: 'fireball',
    mult: 2.7, hitAt: 0.26, sfx: 'fire', color: 0xff7a2a,
    projectile: { speed: 15, radius: 0.6, aoe: 2.7, color: 0xff6a1f },
  },
  mage_s2: {
    id: 'mage_s2', cd: 9.0, dur: 0.82, anim: 'Spellcasting', kind: 'nova',
    radius: 4.8, mult: 1.65, hitAt: 0.4, stun: 2.4, slow: 3.2, sfx: 'frost', color: 0x7fe3ff,
  },
  mage_tag: {
    id: 'mage_tag', cd: 0, dur: 0.66, anim: 'Spellcast_Shoot', kind: 'nova',
    radius: 4.6, mult: 2.05, hitAt: 0.22, stun: 1.5, sfx: 'frost', color: 0x9fe9ff, isTag: true,
  },

  // ── Ranger (Ranged) ───────────────────────────────────────────────
  ranger_s1: {
    id: 'ranger_s1', cd: 4.5, dur: 0.82, anim: '1H_Ranged_Shooting', kind: 'volley',
    count: 5, spread: 0.52, mult: 0.98, hits: [0.12, 0.24, 0.36, 0.48, 0.6], sfx: 'arrow', color: 0x9cff8a,
    projectile: { speed: 23, radius: 0.32, pierce: 1 },
  },
  ranger_s2: {
    id: 'ranger_s2', cd: 9.0, dur: 0.7, anim: '2H_Ranged_Shoot', kind: 'barrage',
    count: 3, spread: 0.16, mult: 1.55, hitAt: 0.18, speedBuff: 5.0, sfx: 'arrow', color: 0x9cff8a,
    projectile: { speed: 30, radius: 0.48, pierce: 99 },
  },
  ranger_tag: {
    id: 'ranger_tag', cd: 0, dur: 0.62, anim: '1H_Ranged_Shooting', kind: 'volley',
    count: 5, spread: 0.62, mult: 1.25, hits: [0.08, 0.16, 0.24, 0.32, 0.4], sfx: 'arrow', color: 0xffd257, isTag: true,
    projectile: { speed: 25, radius: 0.36, pierce: 3 },
  },
};

export const TAG_CD = 6.0;
export const TAG_INVULN = 1.5;
export const TAG_REGEN_PCT = 0.03;   // waiting heroes: 3% max HP per second
export const TAG_COMBO_MULT = 1.8;   // entrance skill damage vs frozen / stunned enemies
export const GROGGY_DURATION = 4.0;
export const GROGGY_DMG_MULT = 1.5;
export const JUST_DODGE_WINDOW = 0.35;
export const JUST_DODGE_BUFF = 5.0;  // attack speed +30%, crit +30%
export const DODGE_CD = 1.4;
export const DODGE_TIME = 0.28;
export const DODGE_DIST = 4.2;
export const DODGE_INVULN = 0.4;
