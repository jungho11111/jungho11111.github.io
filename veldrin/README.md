# VELDRIN KNIGHTS — v0.1.0 (Steps 0.1 – 0.6)

Static HTML5 / CSS3 / Vanilla JS title screen + **Step 0.6 Winter Moonlight Shrine Lobby**, served from GitHub Pages:
**https://jungho11111.github.io/veldrin/**

## Scope
- Step 0.1 App icon (favicon, apple-touch-icon, PWA manifest, og:image)
- Step 0.2 Responsive 16:9 stage (desktop 1920×1080, mobile landscape 844×390, portrait hint)
- Step 0.3 CI logo cut out to transparent WebP with a diagonal specular shimmer sweep
- Step 0.4 Title key art (WebP, max 1920px) with ambient breathe, Canvas 2D sakura petals, foxfire embers
- Step 0.5 Title UI: Settings modal (BGM / SFX / Haptics / Push / Graphics quality / Frame rate / Fullscreen / Language / Account),
  honest Google sign-in info (local Guest), `GLOBAL-1` server list
- Logo Loading / Splash Screen (inline critical CSS, royal-navy + antique gold + foxfire): real preload of
  `logo.webp` / active `bg_title` / `icon-192.png` + `document.fonts.ready` + CSS, smooth 0→100% gold progress bar
  with a glowing leading spark, localized status text (ko · en · ja · tw, honours `veldrin.settings.v1`),
  ≥1.3s minimum display, ~200ms hold at 100%, 0.55s cross-fade into the title, 5s fail-safe. Not skippable: the
  title layer is `inert` and all pointer/touch/key input is swallowed until the fade-out finishes.
- **Step 0.6 Winter Lobby Scaffold (0 extra AI images)**:
  - `GAME START` fades the title scene into the **Winter Moonlight Shrine Lobby** (procedural CSS/SVG scene:
    full moon, snow-capped torii, snow-laden pines, stone lanterns, flagstone path, frozen pond) — always boots
    Loading → Title on reload.
  - **Real-time Representative Hero swap** (`js/heroes.js` → `HERO_ROSTER`, `setRepresentativeHero(heroId)`):
    `yukihime` (일러스트 슬롯, portrait `icon-192.png`), `seolhwa` (SD 모드, frost knight), `haru` (SD 모드, foxfire mage).
    Swapping Slot 1 in the **영웅** modal instantly updates the center stage + art-mode badge, top-left portrait and
    the touch speech bubble (tap the hero → bounce, snow burst, SFX, next localized winter line).
  - **HUD**: profile (portrait · editable persisted nickname with pencil · Lv.1 · EXP bar), Gold `12,500` / Gems `1,200` /
    Energy `120/120` with live `FULL` / `mm:ss` recovery timer, top-right Mail · ⚙ Settings (the existing Settings modal,
    with `타이틀로 돌아가기`) · Menu drawer (`타이틀로 돌아가기` + info), left cards `영웅 · 뽑기 · 상점 · 길드`,
    bottom-left circles `출석부 · 임무 · 친구 · 도감`, bottom-center ornate `모험 시작` (`STAGE 1-1 진행 중`),
    bottom-right circles `랭킹 · 채팅`.
  - **Explicitly excluded**: no VIP badge, no event banner, no limited-summon UP banner — right side stays clean scenery.
  - **Living winter atmosphere** (`js/lobby-fx.js`, Canvas 2D): multi-depth falling snow + drifting blue foxfire embers,
    honours the Settings modal Graphics Quality (`high` 120/18 · `medium` 62/9 · `low` 22/0) and Frame rate (30/60).
  - **Persistence** (`localStorage` `veldrin.lobby.v1`): `teamSlots`, `nickname`, resources, energy recovery clock.
  - **Localization**: ko · en · ja · tw for the whole lobby, notices, hero names and dialogue lines.
- **Global 17-asset UI pack integration (approved `veldrin_global_ui_pack/`, WebP in `assets/ui/`)**:
  - Left rail cards `btn_hero · btn_gacha · btn_shop · btn_guild` (illustrated square cards with hover lift + gold glow + press scale)
    with live localized labels (`영웅/뽑기/상점/길드` · `HERO/GACHA/SHOP/GUILD` · `英雄/召喚/ショップ/ギルド` · `英雄/召喚/商店/公會`) inside the dark lower band.
  - Bottom-center `btn_adventure` CTA (~2.15:1) with live localized title + `STAGE 1-1 진행 중` ribbon text (crisp dark-gold outline + subtle scrim).
  - Resource pills use `ico_gold · ico_gem · ico_energy`; top-right `ico_mail · ico_settings · ico_menu` (mail red dot via CSS);
    bottom medals `ico_attendance · ico_quest · ico_friend · ico_codex` and `ico_ranking · ico_chat` with live localized labels.
  - **Edge-anchored full-viewport HUD**: `.lobby-frame` now fills the real viewport (100vw × 100dvh) with `--hu` (HUD unit)
    scaling set by `resizeFrame()`, so 20:9 phones get zero 16:9 letterbox; HUD hugs real edges + safe-area insets.
    On compact landscape phones (≤600px tall) the HUD unit is boosted (design height 514.3 units) for enlarged thumb-friendly
    buttons (~1.3–1.6×), and the speech bubble stays anchored left of the center hero with clear air from the `길드` card.
- **Automatic landscape fullscreen**: `manifest.json` is `display: fullscreen` + `orientation: landscape`; on the first
  touch/mobile gesture and on `GAME START` (any device) the app best-effort calls
  `requestFullscreen({ navigationUI: 'hide' })` (+ `webkitRequestFullscreen` fallback) and `screen.orientation.lock('landscape')`,
  all silently guarded. `100dvh`/`100vw` + `viewport-fit=cover` + `env(safe-area-inset-*)` keep the layout edge-to-edge when
  the Fullscreen API is unavailable (iOS Safari, desktop policy, headless). A `전체화면` switch in Settings → Display
  reflects live `document.fullscreenElement`.

Real Google OAuth is not connected; the app never pretends a Google account signed in and offers a local Guest stored in `localStorage`.

## Structure
```
veldrin/
├─ index.html          semantic markup + inline SVG icons/scene (no external requests)
├─ manifest.json       PWA manifest (fullscreen · landscape)
├─ favicon.ico · favicon-32.png
├─ css/style.css       royal-navy × antique-gold design system + Step 0.6 winter lobby
├─ js/splash.js        logo loading screen: real preload steps, progress, min-time, fade, input shield
├─ js/i18n.js          ko · en · ja · zh-Hant strings
├─ js/audio.js         WebAudio BGM (pentatonic breeze + koto plucks) & SFX
├─ js/fx.js            title Canvas 2D petals / embers / sparkles (quality + fps throttled)
├─ js/heroes.js        HERO_ROSTER, ART_SLOTS, veldrin.lobby.v1 state, setRepresentativeHero, procedural hero art
├─ js/lobby-fx.js      winter lobby Canvas 2D snow + blue foxfire embers + tap snow burst
├─ js/lobby.js         lobby HUD, hero stage, hero formation modal, menu drawer, notices, rename, energy timer
├─ js/app.js           state, view transitions (title ⇄ lobby), modals, fullscreen, safe-area scaling (title --fs · lobby --hu)
└─ assets/
   ├─ ui/               approved 17-asset global UI pack as WebP: btn_hero/gacha/shop/guild/adventure.webp,
   │                     ico_gold/gem/energy/mail/settings/menu/attendance/quest/friend/codex/ranking/chat.webp
   ├─ bg_title.webp (1920) · bg_title-960.webp · bg_title.jpg fallback
   ├─ logo.webp (1600×812 RGBA cut-out of the CI logo)
   ├─ icon-192.png · icon-512.png · apple-touch-icon.png · favicon-16.png
```

## Drop-in art slots (1-line swap)
No extra AI images are generated for Step 0.6. When clean, UI-free art is ready, drop the files into `assets/`
and edit **`js/heroes.js` → `ART_SLOTS`** (one line each, no other code changes):

```js
const ART_SLOTS = {
  background: 'assets/bg_lobby_winter.webp',        // replaces the procedural winter shrine scene
  heroes: {
    yukihime: 'assets/heroes/yukihime.webp',        // replaces the illustration-mode placeholder
    seolhwa:  'assets/heroes/seolhwa.webp',         // replaces the SD frost-knight placeholder
    haru:     'assets/heroes/haru.webp'             // replaces the SD foxfire-mage placeholder
  }
};
```

Layout, art-mode badges, portrait, speech bubble and QC labels stay wired automatically.

## Local preview
```
python3 -m http.server 8080 -d veldrin
# → http://127.0.0.1:8080/
```

## QA
`../_qa/capture_veldrin_ui_final.py` (untracked) verifies the 17-asset UI integration + edge-anchored 20:9 HUD:
915×412 @2x ultrawide, 1920×1080 desktop, EN (zero Korean), JA/TW live text, all 17 WebP assets loaded, zero overlap
(including speech bubble vs left rail), zero overflow, enlarged mobile buttons, hero Slot-1 swap, Settings/Menu notices,
and zero console/page/request errors. Screenshots: `_qa/veldrin_final_lobby_ultrawide.png`, `_qa/veldrin_final_lobby_desktop.png`,
`_qa/veldrin_final_lobby_en.png`.
`../_qa/capture_veldrin_lobby.py` (untracked) drives headless Chromium through the splash (not skippable) → title
(Steps 0.1–0.5 intact) → `GAME START` → lobby: default hero, HUD layout/overlap/overflow, no VIP/event/summon-UP text,
hero modal live swap (Yukihime → Seolhwa → Haru), tap dialogue cycle, nickname edit + persistence, notices, Settings modal
+ Graphics Quality/FPS on the lobby canvas, ko/en/ja/tw, back-to-title (Settings & Menu), reload persistence, data reset,
fullscreen auto-attempt stubs + toggle state, safe-area insets, 844×390 mobile landscape, and zero console/page/request errors.
Deliverable screenshots land in `_qa/` (untracked, never committed):
`veldrin_lobby_desktop.png`, `veldrin_lobby_hero_swap.png`, `veldrin_lobby_mobile.png`.
`../_qa/capture_veldrin.py` / `capture_veldrin_splash.py` cover the earlier Steps 0.1–0.5 and splash checks.
