# PROJECT MONTAG — M1 (3-Hero Real-Time TAG 3D Action RPG)

True 3D (Three.js WebGL) tag-action RPG prototype: a 3-hero party (**Knight / Mage / Ranger**) swaps in real time on a warm fantasy dungeon arena, fighting 3 waves of KayKit skeletons and a **Bone Lord** boss with a groggy-break system.

Live: https://jungho11111.github.io/montag/

## Run locally
Static site, no build step:
```bash
cd montag
python3 -m http.server 8080
# open http://127.0.0.1:8080/
```
All assets are bundled locally under `assets/` and `lib/` — no external CDN, no network calls at runtime.

## Controls
| Action | PC | Touch |
|---|---|---|
| Move | `WASD` / Arrow keys | Virtual joystick (bottom-left) |
| Basic 3-hit combo | `J` (hold to chain) | **ATTACK** button |
| Skill 1 / Skill 2 | `K` / `L` | **K** / **L** buttons (cooldown gauge) |
| Dodge (just-dodge buff) | `Space` | **DODGE** button |
| TAG swap (6s CD) | `1` / `2` / `3` or tap a party card | **TAG** button or tap a party card |
| AUTO / 2X / Sound / Pause | HUD buttons (top-right), `P` / `Esc` pause | Same HUD buttons |

## M1 Features
- **3D arena** — KayKit Dungeon Remastered floor tiles, walls, pillars, torches (flickering point lights), banners, real-time directional shadows, smooth follow camera, roots grounded at `y = 0`.
- **3-hero TAG party** — entrance skill auto-cast + 1.5s invulnerability, 6s tag cooldown, waiting heroes regenerate 3% max HP/s, and **TAG COMBO!** (1.8× entrance damage) when swapping onto a frozen / stunned / groggy enemy.
  - Knight: Dash Slash / Whirlwind (3-hit basic combo, knockback finisher)
  - Mage: Fireball / Frost Nova (freeze + slow)
  - Ranger: Rapid Volley / Piercing Barrage (+30% move speed buff)
- **Combat feel** — 3-hit basic combo, hit-stop, camera shake, particle bursts, floating damage numbers, crits, combo counter, procedural WebAudio SFX.
- **Dodge** — short dash with invulnerability; **JUST DODGE!** within the window grants ATK SPD +30% / CRIT +30% for 5s and charges the boss groggy gauge.
- **Stages & boss** — 3 waves (melee / ranged / caster skeletons) → **Bone Lord** boss with red ground telegraphs (slam, triple shockwave, cleave) and a **groggy gauge**: fill it to stun the boss for 4s with 1.5× damage taken. Clearing a stage starts the next one with scaled enemies.
- **AUTO / 2X** — AUTO approaches, combos, uses skills, dodges telegraphed boss attacks, and chains tags / tag combos. 2X doubles simulation speed.
- **Title + 4 languages** — 3D title stage with the 3 heroes idling, language picker **EN / KR / JP / 繁中**, game starts with a user gesture (AudioContext is never created before that).

## Project structure
```
montag/
├─ index.html            UI shell (title, HUD, modals)
├─ style.css             responsive layout (desktop 16:9, mobile landscape 844×390, portrait 360×800)
├─ js/
│  ├─ main.js            bootstrap, title 3D stage, input, portraits, QA hooks
│  ├─ i18n.js            EN / KR / JP / 繁中 strings
│  ├─ data/
│  │  ├─ heroes.js       knight / mage / ranger stats, anims, combo kits
│  │  ├─ skills.js       skill data + tuning constants (tag CD, groggy, just dodge…)
│  │  └─ stages.js       enemy types, waves, boss patterns, stage scaling
│  └─ core/
│     ├─ assets.js       bundled GLTF loader
│     ├─ character.js    SkeletonUtils clone + AnimationMixer controller + weapon attach
│     ├─ arena.js        arena assembly + lights + torches
│     ├─ fx.js           particles, projectiles, telegraphs, slash arcs
│     ├─ audio.js        procedural WebAudio SFX
│     ├─ ui.js           DOM HUD, floaters, banners, cooldowns
│     └─ game.js         gameplay core: party, TAG, combat, waves, boss, AUTO AI
├─ lib/                  Three.js r160 + GLTFLoader + SkeletonUtils (MIT, local)
├─ assets/
│  ├─ chars/             KayKit Adventurers + Skeletons .glb (CC0)
│  ├─ weapons/skl/       KayKit Skeleton weapons .gltf (CC0)
│  └─ env/               KayKit Dungeon Remastered .glb (CC0)
└─ CREDITS.md            asset sources & licenses
```

## QA hooks
When served, `window.__montag` exposes deterministic test helpers (`freeze`, `step`, `advance`, `render`, `state_`, `feetCheck`, etc.) used by the Playwright verification scripts in `/workspace/montag/qa/`.
