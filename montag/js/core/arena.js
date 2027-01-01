// PROJECT MONTAG — warm fantasy dungeon arena assembled from KayKit Dungeon Remastered (CC0) GLBs
import * as THREE from 'three';

export const ARENA_RADIUS = 14.2;
const FLOOR_HALF = 16; // interior floor spans [-16, 16] → 8×8 tiles of 4 units
const WALL_LINE = 18;

function place(gltf, parent, x, y, z, rotY = 0, scale = 1) {
  const obj = gltf.scene.clone(true);
  obj.position.set(x, y, z);
  obj.rotation.y = rotY;
  obj.scale.setScalar(scale);
  obj.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.material) o.material.side = THREE.FrontSide;
    }
  });
  parent.add(obj);
  return obj;
}

export function createArena(assets) {
  const E = assets.env;
  const group = new THREE.Group();
  group.name = 'arena';

  // ── Floor: 8×8 large tiles (4×4), top surface at y = 0 ──────────────
  const floor = new THREE.Group();
  const n = 8;
  for (let ix = 0; ix < n; ix++) {
    for (let iz = 0; iz < n; iz++) {
      const x = -FLOOR_HALF + 2 + ix * 4;
      const z = -FLOOR_HALF + 2 + iz * 4;
      const tile = place(E.floor_tile_large, floor, x, -0.05, z, 0, 1);
      if ((ix * 7 + iz * 3) % 5 === 0) tile.rotation.y = Math.PI / 2;
    }
  }
  // decorative tiles near the walls (not in the middle of the fight area)
  const decoSpots = [[-13.5, -13.5, 0], [13.5, -13.5, 1], [-13.5, 13.5, 2], [13.5, 13.5, 3]];
  decoSpots.forEach(([x, z, r]) => place(E.floor_tile_small_decorated, floor, x, -0.05, z, r * Math.PI / 2, 1));
  place(E.floor_tile_small_broken_A, floor, 0.5, -0.052, -13.2, 0.4, 1);
  place(E.floor_tile_small_broken_A, floor, -7.5, -0.052, 12.6, 1.9, 1);
  group.add(floor);

  // ── Perimeter walls (4×4 modules) ───────────────────────────────────
  const walls = new THREE.Group();
  const wallGltf = [E.wall, E.wall, E.wall, E.wall_pillar, E.wall, E.wall_broken];
  const seg = 4;
  for (let side = 0; side < 4; side++) {
    const rot = side * Math.PI / 2;
    const dir = new THREE.Vector3(Math.sin(rot), 0, Math.cos(rot)); // outward normal
    const tangent = new THREE.Vector3(Math.cos(rot), 0, -Math.sin(rot));
    for (let i = -4; i <= 4; i++) {
      const g = wallGltf[(i + 8 + side * 2) % wallGltf.length];
      const p = dir.clone().multiplyScalar(WALL_LINE).add(tangent.clone().multiplyScalar(i * seg));
      place(g, walls, p.x, 0, p.z, rot, 1);
    }
  }
  // corner pillars
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  corners.forEach(([sx, sz]) => place(E.pillar_decorated, walls, sx * 17.2, 0, sz * 17.2, sx * sz > 0 ? 0 : Math.PI / 2, 1));
  group.add(walls);

  // ── Inner columns + barrier columns for depth framing ───────────────
  const deco = new THREE.Group();
  const colSpots = [[-16.4, -6, 0], [-16.4, 6, 0], [16.4, -6, 0], [16.4, 6, 0], [-6, -16.4, 0], [6, -16.4, 0], [-6, 16.4, 0], [6, 16.4, 0]];
  colSpots.forEach(([x, z]) => place(E.column, deco, x, 0, z, 0, 1));
  place(E.pillar, deco, -15.2, 0, -15.2, 0, 0.9);
  place(E.pillar, deco, 15.2, 0, -15.2, 0, 0.9);
  place(E.pillar, deco, 15.2, 0, 15.2, 0, 0.9);
  place(E.pillar, deco, -15.2, 0, 15.2, 0, 0.9);
  group.add(deco);

  // ── Props (kept outside the fight circle) ───────────────────────────
  const props = new THREE.Group();
  place(E.chest, props, 12.6, 0, -14.6, -0.6, 1);
  place(E.barrel_large, props, -14.2, 0, 13.9, 0.3, 0.75);
  place(E.barrel_large, props, -12.6, 0, 14.9, 1.2, 0.65);
  place(E.candle_lit, props, 11.4, 0, -14.9, 0, 1.1);
  place(E.candle_lit, props, 13.6, 0, -13.4, 0, 1.0);
  place(E.candle_lit, props, -13.6, 0, 12.4, 0, 1.0);
  place(E.rubble_large, props, 0, 0, -16.9, 0, 0.55);
  place(E.rubble_large, props, -16.8, 0, 0, Math.PI / 2, 0.5);
  group.add(props);

  // ── Torches on walls + warm flickering lights ───────────────────────
  const torches = [];
  // Phase-1 light budget: only 4 real PointLights (the other 4 torches keep just their emissive flame/glow)
  const torchSpots = [
    // [x, z, rotY, withLight]
    [-8, -17.42, 0, true], [8, -17.42, 0, false],
    [-8, 17.42, Math.PI, false], [8, 17.42, Math.PI, true],
    [-17.42, -8, Math.PI / 2, true], [-17.42, 8, Math.PI / 2, false],
    [17.42, -8, -Math.PI / 2, false], [17.42, 8, -Math.PI / 2, true],
  ];
  const TORCH_INTENSITY = 10, TORCH_DIST = 9;
  const torchGroup = new THREE.Group();
  torchSpots.forEach(([x, z, ry, withLight], i) => {
    const t = place(E.torch_mounted, torchGroup, x, 2.15, z, ry, 1.15);
    // little flame sprite mesh
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffc35a, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    const dir = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry));
    flame.position.set(x + dir.x * 0.45, 2.78, z + dir.z * 0.45);
    torchGroup.add(flame);
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.position.copy(flame.position);
    torchGroup.add(glow);

    let light = null;
    if (withLight) {
      light = new THREE.PointLight(0xff9a45, TORCH_INTENSITY, TORCH_DIST, 2.0);
      light.position.set(x + dir.x * 0.8, 2.9, z + dir.z * 0.8);
      torchGroup.add(light);
    }
    torches.push({ light, flame, glow, base: TORCH_INTENSITY, phase: i * 1.37, baseY: 2.78 });
  });
  group.add(torchGroup);

  // ── Banners ─────────────────────────────────────────────────────────
  const banners = new THREE.Group();
  const bannerGltf = [E.banner_red, E.banner_patternA_red];
  [[-12, -17.5, 0], [0, -17.5, 0], [12, -17.5, 0], [0, 17.5, Math.PI]].forEach(([x, z, ry], i) => {
    place(bannerGltf[i % 2], banners, x, 0.3, z, ry, 1.0);
  });
  group.add(banners);

  // ── Arena boundary ring (visual only) ───────────────────────────────
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(ARENA_RADIUS - 0.08, ARENA_RADIUS + 0.1, 96),
    new THREE.MeshBasicMaterial({ color: 0xffb04a, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  group.add(ring);

  // center emblem ring
  const centerRing = new THREE.Mesh(
    new THREE.RingGeometry(5.4, 5.52, 64),
    new THREE.MeshBasicMaterial({ color: 0xffb04a, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
  );
  centerRing.rotation.x = -Math.PI / 2;
  centerRing.position.y = 0.025;
  group.add(centerRing);

  function update(dt, t) {
    for (const tr of torches) {
      const f = 0.82 + 0.12 * Math.sin(t * 11 + tr.phase) + 0.08 * Math.sin(t * 23.7 + tr.phase * 2.3) + 0.05 * Math.sin(t * 5.1 + tr.phase * 0.7);
      if (tr.light) tr.light.intensity = tr.base * f;
      if (tr.flame) tr.flame.scale.setScalar(0.8 + 0.3 * f);
      if (tr.glow) tr.glow.scale.setScalar(0.8 + 0.35 * f);
    }
  }

  return { group, torches, update };
}

export function createLights(scene) {
  const lights = new THREE.Group();

  // Phase-1 rebalance: lower ambient fill so the warm key + cool rim carve real contrast
  const hemi = new THREE.HemisphereLight(0xffd9b0, 0x3a2035, 0.35);
  lights.add(hemi);

  const amb = new THREE.AmbientLight(0x5a3a55, 0.15);
  lights.add(amb);

  // warm key light with real-time shadows
  const key = new THREE.DirectionalLight(0xffe2b8, 1.95);
  key.position.set(10, 24, 9);
  key.target.position.set(0, 0, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 60;
  key.shadow.camera.left = -22;
  key.shadow.camera.right = 22;
  key.shadow.camera.top = 22;
  key.shadow.camera.bottom = -22;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.035;
  lights.add(key);
  lights.add(key.target);

  // cool rim light, no shadow
  const rim = new THREE.DirectionalLight(0x7e9cff, 0.6);
  rim.position.set(-12, 14, -14);
  lights.add(rim);

  // cool front fill so faces stay readable without washing the warm palette out
  const fill = new THREE.DirectionalLight(0x9fb4ff, 0.25);
  fill.position.set(0, 8, 18);
  lights.add(fill);

  scene.add(lights);
  return { lights, key, rim, fill, hemi, amb };
}
