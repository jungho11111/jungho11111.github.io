# VELDRIN KNIGHTS — v0.1.0 (Steps 0.1 – 0.5)

Static HTML5 / CSS3 / Vanilla JS title screen, served from GitHub Pages:
**https://jungho11111.github.io/veldrin/**

## Scope (v0.1.0)
- Step 0.1 App icon (favicon, apple-touch-icon, PWA manifest, og:image)
- Step 0.2 Responsive 16:9 title stage (desktop 1920×1080, mobile landscape 844×390, portrait hint)
- Step 0.3 CI logo cut out to transparent WebP with a diagonal specular shimmer sweep
- Step 0.4 Title key art (WebP, max 1920px) with ambient breathe, Canvas 2D sakura petals, foxfire embers
- Step 0.5 Title UI: Settings modal (BGM / SFX / Haptics / Push / Graphics quality / Frame rate / Language / Account),
  `GAME START` notice, honest Google sign-in info (local Guest), `GLOBAL-1` server list
- Logo Loading / Splash Screen (inline critical CSS, royal-navy + antique gold + foxfire): real preload of
  `logo.webp` / active `bg_title` / `icon-192.png` + `document.fonts.ready` + CSS, smooth 0→100% gold progress bar
  with a glowing leading spark, localized status text (ko · en · ja · tw, honours `veldrin.settings.v1`),
  ≥1.3s minimum display, ~200ms hold at 100%, 0.55s cross-fade into the title, 5s fail-safe. Not skippable: the
  title layer is `inert` and all pointer/touch/key input is swallowed until the fade-out finishes.

Step 0.6 (character creation / lobby / battle) is **not** included yet — `GAME START` shows an honest
"Step 0.6 in preparation" notice. Real Google OAuth is not connected; the app never pretends a Google
account signed in and offers a local Guest stored in `localStorage`.

## Structure
```
veldrin/
├─ index.html          semantic markup + inline SVG icons (no external requests)
├─ manifest.json       PWA manifest (icons from assets/)
├─ favicon.ico · favicon-32.png
├─ css/style.css       royal-navy × antique-gold design system
├─ js/splash.js        logo loading screen: real preload steps, progress, min-time, fade, input shield
├─ js/i18n.js          ko · en · ja · zh-Hant strings
├─ js/audio.js         WebAudio BGM (pentatonic breeze + koto plucks) & SFX
├─ js/fx.js            Canvas 2D petals / embers / sparkles (quality + fps throttled)
├─ js/app.js           state, localStorage persistence, modals, haptics, scaling
└─ assets/
   ├─ bg_title.webp (1920) · bg_title-960.webp · bg_title.jpg fallback
   ├─ logo.webp (1600×812 RGBA cut-out of the CI logo)
   ├─ icon-192.png · icon-512.png · apple-touch-icon.png · favicon-16.png
```

## Assets
Only the three user-confirmed original images are used (no additional AI generation):
app icon, CI logo (dark navy background cut out to alpha), title key art.
All sound is synthesized at runtime with WebAudio; no audio files are downloaded.

## Local preview
```
python3 -m http.server 8080 -d veldrin
# → http://127.0.0.1:8080/
```

## QA
`../_qa/capture_veldrin.py` (untracked) drives headless Chromium through every modal, setting,
language, quality level and reload-persistence check, on local and live deployments.
`../_qa/capture_veldrin_splash.py` covers the splash screen: mid-loading screenshots (desktop 1920×1080,
mobile landscape 844×390), not-skippable click/tap/key attack during loading, ko/en/ja/tw status text,
timing (min display / hold / cross-fade), fail-safe timeout and zero console/page/request errors.
