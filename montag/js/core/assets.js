// PROJECT MONTAG — bundled asset loader (no external CDN at runtime)
import { GLTFLoader } from '../../lib/loaders/GLTFLoader.js';

export const CHAR_FILES = ['Knight', 'Mage', 'Rogue', 'Skeleton_Warrior', 'Skeleton_Rogue', 'Skeleton_Mage'];
export const ENV_FILES = [
  'floor_tile_large', 'floor_tile_large_rocks', 'floor_tile_small_decorated', 'floor_tile_small_broken_A',
  'wall', 'wall_corner', 'wall_broken', 'wall_pillar', 'column', 'pillar', 'pillar_decorated', 'barrier_column',
  'torch_mounted', 'torch_lit', 'banner_red', 'banner_patternA_red', 'chest', 'barrel_large', 'rubble_large', 'candle_lit',
];
export const WEAPON_FILES = ['Skeleton_Axe', 'Skeleton_Blade', 'Skeleton_Crossbow', 'Skeleton_Staff'];

export function loadAssets(onProgress) {
  const loader = new GLTFLoader();
  const jobs = [];
  CHAR_FILES.forEach(n => jobs.push({ bucket: 'chars', name: n, url: `assets/chars/${n}.glb` }));
  ENV_FILES.forEach(n => jobs.push({ bucket: 'env', name: n, url: `assets/env/${n}.glb` }));
  WEAPON_FILES.forEach(n => jobs.push({ bucket: 'weapons', name: n, url: `assets/weapons/skl/${n}.gltf` }));

  const out = { chars: {}, env: {}, weapons: {}, failed: [] };
  let done = 0;
  const total = jobs.length;

  // one retry on error so a single dropped/cut response cannot leave the loader stuck below 100%
  function run(job) {
    loader.load(job.url,
      gltf => {
        out[job.bucket][job.name] = gltf;
        done++;
        onProgress && onProgress(done / total, job.url, null);
        if (done === total) resolveAll();
      },
      undefined,
      err => {
        if (!job.retried) {
          job.retried = true;
          console.warn('[assets] retry', job.url, err && err.message);
          setTimeout(() => run(job), 300);
          return;
        }
        out.failed.push(job.url);
        console.warn('[assets] failed', job.url, err && err.message);
        done++;
        onProgress && onProgress(done / total, job.url, err);
        if (done === total) resolveAll();
      });
  }
  let resolveAll = () => {};
  return new Promise((resolve) => {
    resolveAll = () => resolve(out);
    jobs.forEach(run);
  });
}
