# PROJECT MONTAG — Credits & Licenses

All 3D assets are bundled locally inside `assets/` (no runtime CDN requests).

## 3D Characters & Weapons — KayKit (CC0 1.0 Universal)
Author: **Kay Lousberg** (https://www.kaylousberg.com / https://kaylousberg.itch.io) — License: **CC0 1.0** (free for personal & commercial use, no attribution required; credited here anyway).

| Pack | Files used | Source |
|---|---|---|
| KayKit Character Pack: Adventurers 1.0 | `assets/chars/Knight.glb`, `Mage.glb`, `Rogue.glb` (Rogue is used as the crossbow-wielding **Ranger**; the embedded `2H_Sword`, `2H_Staff`, `1H_Crossbow` weapon meshes in each handslot are toggled visible) | https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0 · https://kaylousberg.itch.io/kaykit-adventurers |
| KayKit Character Pack: Skeletons 1.0 | `assets/chars/Skeleton_Warrior.glb`, `Skeleton_Rogue.glb`, `Skeleton_Mage.glb`; weapons `assets/weapons/skl/Skeleton_Axe.gltf`, `Skeleton_Blade.gltf`, `Skeleton_Crossbow.gltf`, `Skeleton_Staff.gltf` (attached to `handslot.r`) | https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0 · https://kaylousberg.itch.io/kaykit-skeletons |
| KayKit Dungeon Remastered 1.0 | `assets/env/*.glb` — floor tiles, modular walls, columns, pillars, wall torches, banners, chest, barrels, candles, rubble | https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0 · https://kaylousberg.itch.io/kaykit-dungeon-pack |

Each pack ships its `LICENSE.txt` in the upstream repository (Creative Commons Zero, CC0).

## Engine — Three.js r160 (MIT License)
Bundled locally under `lib/`:
- `lib/three.module.js` (https://threejs.org)
- `lib/loaders/GLTFLoader.js`
- `lib/utils/SkeletonUtils.js`
- `lib/utils/BufferGeometryUtils.js`

## Audio
All sound effects (swing, hit, crit, arrow, fireball, frost nova, dash, tag, tag combo, just dodge, telegraph, boss slam, groggy, victory, defeat, UI) are **procedurally synthesized at runtime with the WebAudio API** (`js/core/audio.js`). No audio files are downloaded or bundled. The AudioContext is created only on the first user gesture.

## UI
- Hero portraits in the HUD are rendered in-engine from the 3D hero models at startup (no external images).
- Fonts: system fonts only (Georgia / Noto Sans KR / system sans-serif); no webfont downloads.

## Original Work
Game design, code, skill kits, stage/boss logic, AUTO AI, i18n (EN / KR / JP / 繁中) and procedural VFX were built for PROJECT MONTAG M1.
