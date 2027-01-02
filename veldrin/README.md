# VELDRIN KNIGHTS — v0.1.0 (Steps 0.1 – 0.7)

Static HTML5 / CSS3 / Vanilla JS title screen + **Step 0.6 Winter Moonlight Shrine Lobby** + **Step 0.7 Hero Roster & Team Formation** + **Step 0.8 51-Hero Master Roster · 5-Tier Rarity (UR~N) · Full Hero Codex** + **Official 51-Hero Real Portrait Pass**, served from GitHub Pages:
**https://jungho11111.github.io/veldrin/**

## Step 0.39 — 🧹 가방 정리 (거래 배지 · 거래소 등록 버튼 제거) — current
- **가방 셀 `거래` 배지 전면 제거**: `lobbyextras.js` `cellHtml()`에서 `<span class="bd bd-trade">` 렌더링을 삭제(ko/en/ja/tw 공통 · CSS 숨김 아님) → 가방 그리드 안 배지 요소 0개. 장착 `E` 배지(`.bd-e`)·등급 테두리(`t-*`)·선택 골드 하이라이트(`.slot.sel`)는 그대로 유지. 사용하지 않게 된 `.bd-trade` CSS 3줄 삭제.
- **우측 장비 정보창 `거래소 등록` 버튼 제거**: `renderCompare()`에서 `.cmp-trade`(`data-bag-action="sell"`) 버튼과 `onBagActionClick`의 `sell` 분기를 삭제 → 우측 패널 액션은 `장착하기`/`해제` 하나만. `.cmp-trade` CSS 블록 삭제.
- **버튼 자리 정돈**: 사라진 37.6px를 스탯 리듬에 분배(`.cmp-cur-in` 30→33 · `.cmp-row` 패딩 3→4.75 · `.cmp-pw` 패딩 4→5 · `.cmp-note` margin-top 4→6 + `min-height: 19px` 2줄 고정 박스(내용은 `<span>` 랩) · `.cmp-actions` padding-top 4→6) → 섹션 간격 6/2/4/6/7.5px, CTA 하단 여백 0, 우 패널 오버플로 0 (EN 2줄 안내문도 19px 안에 수용).
- **유지**: 상단 우측 `거래소` 버튼(`#bagMarketBtn`) → 골드 거래소 오픈 → `판매 등록` 탭에서 아이템 선택·가격 입력·`판매 등록` 버튼 활성(QA 확인). 거래소 내부 기능·`tradable` 데이터·`market.js`는 무변경.
- **검증**: 라이브 Playwright QA — 콘솔/페이지/4xx 0 · `backdrop-filter` 0 · 가방 안 `거래` 배지 0 · `거래소 등록` 버튼 0 · 6×6 정사각(47px, 844×390 43.34px) · 3단 비율 27.53% / 50.06% / 22.41% 유지 · 패널 오버플로 0 · EN/JA/TW 한글 0. 신규 AI 이미지 0회.
- **Cache**: `?v=20270102-bagclean1` (`css/style.css`, `index.html`, 25곳). i18n 키 추가 0(기존 키 잔존, 렌더링만 안 함).

## Step 0.38 — 🎒 가방 3단 개편 (6×6 그리드 · 좌우 축소) (previous)
- **3단 비율 재조정** (915×412 기준, CSS 실측): 좌 캐릭창 `314 → 242px` (27.53%) · 중 그리드 `350 → 440px` (50.06%) · 우 장비 정보창 `215 → 197px` (22.41%). 패널 간격 8px · 좌우 여백 10px 그대로, 세 패널 모두 `panel154` 장식 프레임(14px) 안쪽에 내용이 들어오도록 패딩 재튜닝(가운데 18/14/15 · 우 16/14/14).
- **가운데 6×6 그리드**: `repeat(6, 47px)` 정사각 셀(간격 2.8px)로 개편 — 915×412에서 **6열×6행 = 36칸이 스크롤 없이 한 화면에** 들어오고, 기본 용량 48칸은 8행(스크롤 100px), 확장 용량 최대 148칸(25행)까지 자연스럽게 세로 스크롤(가로 오버플로 0px). 셀 `거래` 배지(6.5px·우상단)·장착 `E` 배지(13px·좌상단)·등급 테두리·선택 골드 하이라이트·빈 슬롯 다이아몬드 패턴 유지. 상단 탭 5개(10px) + `보유 N / 용량` 배지 한 줄 유지.
- **좌 캐릭창**: 9칸 슬롯 40 → 36px(좌·우 열 x=14/192, 4행 간격 56px, 장화 하단 중앙), 라벨 8px, 전신 스탠딩 152×213 → 142×199, 발판·후광 재배치, 상단 `등급 < 이름 > 속성 · Lv · 전투력` 헤더 12.5px로 축소해 겹침·줄바꿈 0. EN 슬롯 라벨 7px(Necklace 등 수용).
- **우 정보창**: 패딩 14px 기준 내부 169px에 맞춰 여백만 조정(tile·스탯 비교·전투력 바·`장착하기`/`거래소 등록` 버튼 그대로) — 가로 오버플로·내부 줄바꿈 0.
- **검증**: 라이브 Playwright QA — 콘솔/페이지/4xx 0 · `backdrop-filter` 0 · 915×412·844×390·1280×720 패널 오버플로 0px · 셀 정사각(47×47, 844×390에서 43.34×43.34) · EN/JA/TW 한글 0건 · 탭 전환·셀 선택·장착/해제·거래소 등록(판매 탭 연동)·팀 `< >` 전환·48/148 스크롤 정상. 신규 AI 이미지 0회(`pack544` 그대로).
- **Cache**: `?v=20270102-bag6x6` (`css/style.css`, `index.html`). — Step 0.39에서 `?v=20270102-bagclean1`로 갱신

## Step 0.37 — Shop 3: 일반 소환권 판매 전면 제거 · 올인원 꿀템 개편 (버프 물약 = 광고 보기) (previous)
- **일반 소환권 판매 0건**: `영웅 소환권` · `장비 소환권` · `유물 소환권` 상품을 상점 전체(젬 상점 `소환권` 탭 삭제·골드 상점·초보 한정판·스페셜·마일리지)에서 전면 제거. `ticket_hero/gear/relic` 지급 상품 0개, `gacha.js`/`equip.js`의 기존 저장분 소비 로직은 그대로 유지. `SSR/UR 확정권` 판매 0건 유지, **`SR 확정권`(ticket_sr)은 초보 모험가 스타터 팩 · 유키히메 픽업 패키지 보상으로 유지**.
- **💎 젬 상점 (전 품목 `limit: null` 무제한)**
  - **`버프·편의` 탭 (신규)**: `경험치 2배 물약 (1시간)` · `골드 2배 물약 (1시간)` · `드랍률 UP 주문서 (1시간)` — **3종 모두 보상형 광고 `광고 보기 (+1시간)` 결제** (젬/골드 미차감 · 횟수 제한 없음). 클릭 → 2초 체험 광고 오버레이(`광고 시청 중... → 잠시만 기다려 주세요`) → 완료 즉시 버프 `+1시간` 누적(연속 시청 시 누적: 2회 → 2시간) + 토스트 `{이름} 적용 · 남은 시간 HH:MM:SS`. `가방 슬롯 확장권 (+10칸)` 400젬(무제한) — `VeldrinEquip.addBagSlots(+10)`로 가방 용량 48 → 최대 148칸(+100)까지 영구 확장(`veldrin.equip.v1.bagBonus`), 상한 도달 시 버튼 `확장 한도 완료`. 밴드·레일 안내 `버프 물약 3종 = 광고 보고 +1시간 · 횟수 제한 없음` / `버프 물약은 광고 보고 +1시간`.
  - **`성장·재화` 탭**: 골드 주머니 小 20K 150 / 中 60K 400 / 大 200K 1,100 · **장비 강화석** ×30 300 / ×100 900 · 스킬 강화석 ×30 300 / ×100 900 · **각성 정수**(불꽃 정령의 정수 ×10) 300 · 에너지 포션 +80 120. 9종이 3행에 스크롤 없이 들어오도록 `is-dense` 압축 그리드 적용.
- **🪙 골드 상점 (전 품목 일일 05:00 / 주간 월 05:00 한정 · 골드 결제)**: **`젬 주머니 ×100`(100,000 골드 → 100 젬 · 기본 일일 2회 + 광고 보기 3회 = 하루 최대 5회 500젬)** 완전 유지(2초 광고 오버레이·`adExtraUsed`·`adKey` 영속 동일) · 에너지 +40 3,000(일 3) · 에너지 팩 +60 4,000(일 2) · **장비 강화석 ×15 5,000(일 2)** · 스킬 강화석 ×15 6,000(일 2) / ×30 11,000(주 2) · 각성 정수 ×10 12,000(일 2). **버프 물약은 골드로 팔지 않음** — `경험치 2배 물약 (30분) 15,000골드` 상품 제거(광고 보기 규칙 일관성).
- **🎁 한정·특가**: `초보 모험가 스타터 팩` 1,200젬(1회) = **SR 확정권 1** + 골드 50,000 + 에너지 60 + 장비 강화석 30 + 경험치 2배(1시간) 1 · `초보 성장 부스트 팩` 900젬 = 골드 30,000 + 스킬 강화석 40 + 장비 강화석 20 · `첫 원정 지원팩` 300젬 = 골드 20,000 + 에너지 40 + 장비 강화석 10 + 스킬 강화석 10 · `일일 무료 보급`(무료·매일) · `각성 준비 팩` 8,000골드(1회) = 불꽃 정령의 정수 20 + 스킬 강화석 10 · `초보 장비 보급 상자` 7,000골드(일 1) = 장비 강화석 20 + 스킬 강화석 15. `스페셜`: 유키히메 픽업 패키지 4,900젬(SR 확정권 1 · 젬 1,500 · 스킬 강화석 50 · 각성 정수 20 · 골드 100,000) · `각성 행운 팩` 18,000골드(주 1) = 각성 정수 30 + 스킬 강화석 20 + 드랍률 UP 주문서(1시간) 1 · 전용 의상 2종 1,200젬. `마일리지`: 스킬 강화석 ×20 300(주 2) · 경험치 2배 물약(1시간) 500(주 1) · 각성 정수 ×10 400(주 1) · 골드 주머니 ×30K 400(주 1).
- **버프 실동작**: `veldrin.shop.v1.buffs = { xp2x, gold2x, dropUp: endMs }` 누적 저장(리로드 유지), `VeldrinShop.getBuffs()`(남은 ms)·`getBuffEnds()`·`addBuff()` 공개. 상점 상단 버프 칩 + 카드 `적용 중 · 남은 시간 HH:MM:SS`, 전투 HUD 상단 버프 칩. **`battle.js`에서 `골드 2배` = 승리 골드 800→1,600(결과 `×2` 배지) 실적용, `드랍률 UP` = 스킬 강화석 승리 드롭 확률 10%→20%(`SE.grantVictoryDrop(null, 2)`) 실적용.** 게임에 경험치(EXP) 시스템이 아직 없어 `xp2x`는 타이머·배지·영속·`getBuffs()`까지만 연결(추후 경험치 도입 시 그대로 적용). **장비 강화 소비처(장비 강화 화면)도 아직 없어 `장비 강화석`은 `veldrin.shop.v1.inv.equip_stone` 재료로 적립**(각성 정수와 같은 방식).
- **가방 확장 UI**: `VeldrinEquip.getCapacity()`/`getBagBonus()`/`addBagSlots()` · 가방 헤더 `보유 N / 용량`·그리드 칸 수가 48+확장으로 실제 증가.
- **Cache**: `?v=20270102-shop3` (`js/shop.js`, `js/i18n.js`, `js/equip.js`, `js/lobbyextras.js`, `js/skill-enhance.js`, `js/battle.js`, `js/lobby.js`, `css/style.css`, `index.html`); lobby shop button opens `gem_buff` by default. i18n 4 locales (ko/en/ja/tw) 741 keys each, 0 missing.

## Step 0.36 — Shop 2 groups: 💎 젬 상점 (unlimited) vs 🪙 골드 상점 (daily/weekly limits + ads) (previous)
- **Left rail split into 2 groups (+ 한정·특가)**: `💎 젬 상점 — 구매 제한 없음 · 무제한` (`소환권` · `골드·강화·에너지`, all `limit: null`, pink group header + `무제한` band), `🪙 골드 상점 — 일일·주간 구매 한정` (`골드 상품`, gold group header + daily/weekly counters), `한정·특가` (`초보 한정판` · `스페셜` · `마일리지`). The header sub-line and section band also state the active group (`젬 상점 · 구매 제한 없음 (무제한)` / `골드 상점 · 일일·주간 구매 한정`).
- **젬 상점 (unlimited, gem only)**: 영웅 소환권 ×1 200 / ×10 1,800 · 장비 소환권 ×1 200 / ×10 1,800 / ×5 950 · 골드 주머니 (소 20K 150 · 중 60K 400 · 대 200K 1,100) · 강화석 ×30 300 / ×100 900 · 에너지 포션 +80 120 — every card reads `제한 없음 · 무제한` and can be bought repeatedly with no `구매 완료` lock (verified 5 consecutive purchases).
- **골드 상점 (all gold-priced, all limited — daily 05:00 / weekly Mon 05:00 resets, persisted in `veldrin.shop.v1`)**:
  - **골드 → 젬 환전 `젬 주머니 ×100` (100,000 골드 → 젬 100개)**: base **2/day**, then the CTA turns into `광고 보고 +1회 오픈 (남은 광고 3/3)`; the 2-second in-shop ad simulation (`광고 시청 중... → 광고 시청 완료! (웹 체험)`) unlocks +1 purchase slot; up to **3 ads → 5 purchases/day (500,000 골드 → 500 젬)**, after which the CTA is disabled as `오늘 한도 완료`. `adExtraUsed` + `adKey` (daily 05:00 reset) are stored in `veldrin.shop.v1`. The old `60,000 골드 → 300 젬` product (`gem_pouch_300`) is **removed**.
  - 에너지 포션 +40 3,000 (3/day) · 에너지 팩 +60 4,000 (2/day) · 스킬 강화석 ×15 6,000 (2/day) · ×30 11,000 (2/week) · 유물 소환권 ×5 4,500 (3/week) · ×10 9,000 (2/week) · 불꽃 정령의 정수 ×10 12,000 (2/day).
  - `유키히메 픽업 패키지 (4,900젬)` stays unchanged (still `SR 확정권 1`, flagged as low value vs the 1,200젬 starter pack).
- **Cache**: `?v=20270102-shop2` (`js/shop.js`, `js/i18n.js`, `css/style.css`, `index.html`); lobby shop button opens the 젬 상점 tab by default. i18n 4 locales (ko/en/ja/tw) 729 keys each, 0 missing.

## Step 0.35 — Hero summon rates (UR 0.05% · SSR 1% · SR 5% · R 35% · N 58.95%) + SR 확정권 + shop cleanup (previous)
- **Hero banner rates (pickup · standard)**: `UR 0.05% · SSR 1% · SR 5% · R 35% · N 58.95%` (sum `100.00%`). `RATES` in `js/gacha.js`; the rate ribbon, the `확률표` modal (rows, per-hero rates, total) and the 10-pull SR+ guarantee (`rollSRPlus`, UR:SSR:SR = 0.05 : 1 : 5) are all derived from it. **Gear / relic summon rates unchanged**: `UR 0.5% · SSR 4.5% · SR 20% · R 35% · N 40%`.
- **SR 확정 소환권 (`ticket_sr`)**: new shop ticket type. On the hero summon screen a single pull consumes it before `ticket_hero`; the draw is **SR 100% 확정** (exactly one SR hero from the 15-hero SR pool; a 100-pull hard pity still wins if both land on the same pull). Stored in `veldrin.shop.v1` `inv.ticket_sr`; saves without it read as `0`.
- **초보 모험가 스타터 팩 (1,200젬 · 1회 한정)**: `SR 확정권 1 + 영웅 소환권 10 + 골드 50,000 + 에너지 60 + 강화석 30` (was `SSR 확정권 1`).
- **SSR / UR 확정권 shop products removed**: `SSR 확정 소환권 (2,400젬 · 소환권 탭)` and `UR 확정 소환권 (9,800젬 · 스페셜 탭)` are no longer sold or listed. `유키히메 픽업 패키지 (4,900젬)` now grants `SR 확정권 1` instead of `UR 확정권 1`. `gacha.js` still consumes legacy `ticket_ssr` / `ticket_ur` already sitting in old saves.
- **Cache**: `?v=20270102-rates1`.

## Step 0.15 — Hero Summon (영웅 소환 · GACHA) — current
- **Entry**: Lobby left-rail `뽑기` button (subtitle now `영웅 소환` / `Summon`) opens the full-screen `#gachaView` (`js/gacha.js?v=20270102-gacha1`); lobby HUD becomes `inert`, Lobby FX / FX particles pause.
- **3-tab left rail**: `픽업 소환` (yukihime close-up face inside `ring158` using `assets/heroes/yukihime.webp` · `object-fit: cover; object-position: 50% 22%`, `UR 0.05% · UP`) · `일반 소환` (3 UR trio: 유키히메 · 떠돌이 검사 · 벚꽃 정령, `51명 전체`) · `장비 소환` (locked/muted, `준비 중` badge → toast `장비 소환은 추후 업데이트됩니다!`).
- **Showcase**: pickup = `standing/yukihime_v2.webp` on a glowing magic floor circle with petals & blue foxfire sparks, `tier_ur`, `PICK UP · UR 0.05%`, `여우귀 무녀 유키히메`, `천장 100회 도달 시 유키히메 100% 확정`, amber-gold pity gauge (`천장 X / 100`, `확정까지 Y회`), decimal rate ribbon, separate standard pity gauge.
- **Locked rates** (step 0.35): `UR 0.05% · SSR 1% · SR 5% · R 35% · N 58.95%` (sum `100.00%`). 10-pull: guarantees at least 1 `SR+` (SR/SSR/UR ratio preserved). Hard pity `100` per banner: **pickup → 100th pull = yukihime 100%** (natural UR: 50% yukihime / 50% char_03·char_27; counter resets on yukihime); **standard → 100th pull = random UR of the 3** (counter resets on any UR).
- **Prices & starter gems (user steering)**: `1회 소환 200` · `10회 소환 1,800` (10% off) · default gems **18,000** (= exactly 100 single pulls, also granted once to returning saves) · top-bar test refill **`+1,800`**.
- **Duplicates**: `localStorage veldrin.gacha.v1` tracks `copies[heroId]` starting at 1 for all 51 heroes (`copies += 1` per pull), `totalPulls`, `pity{pickup,standard}`, `history[]` (last 100). Result cards show `×N`; Hero Detail modal shows `보유 ×N` when copies > 1.
- **Cinematic pull**: Canvas 2D rotating magic circle → rarity-coloured vertical beam (UR prism / SSR gold / SR violet / R sapphire / N silver) with WebAudio summon chime → `UR`/`SSR` reveal splash (yukihime standing cutout · hero `illust_*.webp` · else full-bleed `p_XX.webp`, tier crest, name, stars, `보유 ×N`, tap to continue) → 3D `rotateY` flip result grid (1 big card or 5×2 full-bleed `p_XX.webp` cards) with `다시 1회/10회 소환` + `확인`; `건너뛰기` skip on every stage.
- **Modals**: `확률표` (exact rates + all 51 per-hero rates + rules, ui_154 frame, ui_178 close) and `소환 기록` (last 100 pulls, newest first). All 4 locales `ko/en/ja/tw` with zero Korean leakage outside KO.
- **QA**: `../_qa/capture_veldrin_gacha.py` (`--live` → `_qa/veldrin_gacha_live_qa_report.json` + screenshots `veldrin_gacha_live_phone.png`, `veldrin_gacha_result10_phone.png`, `veldrin_gacha_rates_modal.png`, `veldrin_gacha_live_en.png`).

## Official 51-Hero Real Portrait Roster (current — supersedes the Step 0.8 placeholder notes below)
- **Source of truth**: `veldrin_sd_51/manifest.json` — exactly **51 heroes** with the official Korean names and official rarity counts **UR 3 · SSR 4 · SR 15 · R 19 · N 10** (plus natural EN / JA / TW names, roles and 4-locale bios with zero Korean leakage outside KO).
  - UR (3): 여우귀 무녀 유키히메 `#06` · 떠돌이 검사 `#03` · 벚꽃 정령 `#27`
  - SSR (4): 견습 무녀 `#04` · 성인 닌자 `#05` · 사슴 무녀 `#18` · 불꽃 정령 `#30`
  - SR (15) · R (19) · N (10): full official roster, see `js/heroes_data.js`
- **Real portraits everywhere (ZERO silhouettes)**:
  - `#06 여우귀 무녀 유키히메` keeps the approved full illustration `assets/heroes/yukihime.webp` for card / lobby / profile slots and stores her SD cutout `assets/heroes/sd/char_06.webp` as `sdSprite` for future battle use.
  - The other 50 heroes render their real crisp SD cutout `assets/heroes/sd/char_XX.webp` (`object-fit: contain`) inside a rarity-coloured gradient backdrop — UR prismatic, SSR gold, SR purple, R blue, N gray — via the `.rc-art-sd` rules at the end of `css/style.css`.
- **Owned starter roster (18 / 51 = 35%)**: UR 3 · SSR 4 · SR 6 · R 3 · N 2 — every owned roster card is real art; the 33 reserve heroes appear in the Codex dimmed with `ico_lock.webp` (real art still readable). Roster tab counts `18 / 3 / 4 / 6 / 3 / 2`; Codex tab counts `51 / 3 / 4 / 15 / 19 / 10`.
- **Real SD cutouts in the Lobby**: Slot I swap drives the lobby stage, portrait avatar and team medals with the same real SD cutout (contained, transparent), and `여우귀 무녀 유키히메` shows the full illustration.
- **#28 대나무 정령 cutout fix**: re-extracted with a strict pure-chroma background threshold (`G > 205, R < 95, B < 95, ex > 105` + enclosed `#00FF00` holes, 2px edge-only despill) so the pastel-mint hair, bangs, twin buns, bamboo leaves and green spirit companion are 100% intact (`veldrin_sd_51/fix_char28_check.png`).
- **QA**: `../_qa/capture_veldrin_51real.py` (local 61/61, `--live` against GitHub Pages) — screenshots `_qa/veldrin_51real_roster_ultrawide.png` · `veldrin_51real_roster_desktop.png` · `veldrin_51real_codex_desktop.png` · `veldrin_51real_codex_en.png` (+ `veldrin_51real_codex_all51.png`).

> The Step 0.6–0.8 notes below describe the previous placeholder roster (18 fake-named heroes + 3 illustrations + procedural silhouettes) and are kept for history only; where they conflict with this section, this section wins.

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
- **Step 0.8 · 51-Hero Master Roster + 5-Tier Rarity (`UR / SSR / SR / R / N`) + Full 51-Hero Codex (`도감`)** — 0 AI image generations:
  - **`js/heroes_data.js` → `VELDRIN_HERO_DATA`** holds **exactly 51 heroes** in codex order `#01`–`#51`, each with
    `id · codexNo · rarity · stars · element (fire/water/wind/light/dark) · role (7 roles) · owned · level · power · seed ·
    names/short/bio in ko·en·ja·tw` (pure Japanese fantasy naming; zero Chinese xianxia naming):

    | Tier | Count | Codex # | Owned by default | Stars | Frame |
    |---|---|---|---|---|---|
    | **UR** | 3 | #01–#03 | 1 (`유키히메` #01) | ★7 | rainbow prismatic ring (animated conic spin) + soft corner gleam |
    | **SSR** | 8 | #04–#11 | 4 (`히무라` #04 · `카구야` #05 · `설화` #06 · `하루` #07) | ★6 | ornate double gold border + shimmer sweep + corner studs |
    | **SR** | 12 | #12–#23 | 8 (`미즈하` … `미도리` #12–#19) | ★4–★5 | amethyst purple ring + inner glow |
    | **R** | 14 | #24–#37 | 2 (`카에데` #24 · `아카네` #25) | ★3 | sapphire blue ring + subtle sheen |
    | **N** | 14 | #38–#51 | 3 (`유키노` #38 · `네코` #39 · `나미` #40) | ★2 | understated gray/slate metal ring |

    **18 owned / 33 reserve = 51** → collection rate **18 / 51 (35 %)**. Every tier appears in both Roster and Codex.
  - **Approved portraits wired to `assets/heroes/` (WebP)**: `yukihime.webp` (existing approved portrait, cropped 1.25:1),
    `himura.webp` + `kaguya.webp` (optimised from `veldrin_hero_samples/ssr_himura_fire.png` · `ssr_kaguya_dark.png`).
    They render in the Roster grid, Codex grid, both detail modals and the Lobby centre stage/avatar when leader.
    The 48 remaining heroes render the existing procedural CJK silhouette emblem (rarity-framed, element-tinted,
    **zero broken images**); unowned codex cards show the same silhouette dark-tinted with `?` + `미보유`.
  - **5-tier rarity borders (pure CSS, container-query units)** driven by one `--tr-*` palette per `[data-rarity]`:
    `.rc-frame` / `.cc-frame` (outer metal ring + inner hairline, `mask-composite: exclude`), team medallions `.ds-medal`,
    detail-modal art (`.detail-art::after` + rarity badge) — applied consistently across Roster cards, Team `I~V` medals,
    Codex cards and both detail modals. `@property --ur-angle` spins the UR conic rainbow (6 s), SSR shimmers (3.6 s);
    all motion is disabled under `prefers-reduced-motion`.
  - **Hero Roster upgrades**: left-rail rarity tabs are now **6 compact tier-styled tabs `전체 / UR / SSR / SR / R / N`**
    (tier ring + emblem medallion + count, 3×2 grid on compact phones — all 6 + `속성/장착/정렬/초기화` fit the rail
    with zero scroll on `915×412`), count pill `18 / 51`, sort `UR → SSR → SR → R → N` (`유키히메` #1, `히무라` · `카구야`
    right next to her), the 6-column `1.25:1` compact card geometry and enlarged touch controls from commit `c90d8b1` untouched.
  - **Hero Codex (`도감`) — full-viewport overlay (`#codexView` + `js/codex.js`), opened from the Lobby bottom-left 도감 button**:
    `← 로비` + `영웅 도감` + progress bar `수집률 18 / 51 (35%)` + `전체/보유/미보유` segmented toggle; filter bar with
    `전체 (51) / UR (3) / SSR (8) / SR (12) / R (14) / N (14)` tabs + element chips (`pack544` icons);
    **6-column scrollable grid of all 51 codex cards `#01`–`#51`** (owned: full bright card + ✓ + `Lv. · 보유`;
    reserve: dark-tinted silhouette + `?` + `미보유`, tier border still visible); tapping any card opens the
    **Codex Hero Info Modal** (`#modalCodexHero`: art/placeholder with tier ring, `#No · 칭호`, rarity badge, ★, element pill,
    role, 4-locale name · title · bio, base-stat preview, owned/locked note). Fully localized ko · en · ja · tw.
  - QA: `../_qa/capture_veldrin_codex51.py` (local 52/52, `--live` against GitHub Pages), screenshots
    `_qa/veldrin_51_roster_ultrawide.png` · `veldrin_51_codex_ultrawide.png` · `veldrin_51_codex_desktop.png` · `veldrin_51_codex_en.png`.
- **Step 0.7 Hero Roster & Team Formation (`영웅 보유 목록`)**:
  - **Ornate roster UI pack (7 AI-generated text-free assets in `assets/ui/roster/`)**: `roster_tab_all · roster_tab_ur ·
    roster_tab_ssr · roster_tab_sr · roster_tab_r · roster_tab_n · roster_btn_team_cta` (WebP, RGBA cut out from `#00FF00`).
    `roster_tab_ur` (prismatic rainbow crystal filigree) and `roster_tab_n` (brushed silver / slate filigree) were generated
    as `--edit` variants of the approved SSR tab so all 6 tier tabs share the same frame geometry. Every tab asset carries its
    medallion on the left ~30% with the right ~70% blank so live localized text (`전체/ALL`, `팀 편성/TEAM EDIT`, …) is layered in HTML/CSS.
  - **Official 544 tier emblems** (`assets/ui/pack544/tier_ur · tier_ssr · tier_sr · tier_r · tier_n.webp`, from
    `veldrin_ui544/raw/ui_491 · ui_490 · ui_489 · ui_488 · ui_487`): the crest sits in every ornate tab's medallion socket,
    in the Hero Codex rarity filter tabs, and beside the rarity label of both detail modals. Unowned codex cards show the
    ornate gold padlock `ico_lock.webp` (`ui_418`) over the dimmed silhouette.
  - Clicking the Lobby **영웅 / HERO** card opens the full-viewport (`100vw × 100dvh` + safe-area) **Hero Roster** with a smooth
    transition; the top-left **← Lobby** button returns to the Winter Lobby keeping the current Slot I hero.
  - **Top bar**: back button, `영웅 보유 목록` title + `보유 영웅 18 / 51` subtitle, live name **search** (matches the current
    locale + every locale variant), **sort dropdown** (Rarity / Level / Name / Power) with asc/desc direction toggle, roster
    count pill (`18 / 51`), and compact Gold / Gems pills using the crisp `ico_gold.webp` · `ico_gem.webp` art (≥1400px wide).
  - **Left filter rail**: 6 full-width **ornate WebP rarity tabs** (`roster_tab_*.webp`) stacked in ONE vertical column —
    `전체 · UR · SSR · SR · R · N` — with the official `tier_*.webp` crest overlaid on each tab's medallion, live labels and
    live owned counts (18 / 1 / 4 / 8 / 2 / 3). On `915×412` the 6 tabs are `28.2hu` tall each (169.2hu + 3×38hu rows + 38hu
    reset + gaps = 329.2hu of the 331.9hu rail interior) so all 6 tabs plus **속성 / 장착 / 정렬 / 초기화** fit with zero rail
    scroll; desktop `1920×1080` renders them at the natural `1100:254` aspect. Accordion groups **속성** (All / Fire / Water / Wind / Light / Dark), **장착** (All / In Team /
    Unassigned) and **정렬** (typo `징렬` fixed → `정렬`, synced with the top sort dropdown); **초기화** resets every filter,
    sort and search.
  - **Hero card grid**: compact landscape cards (`aspect-ratio 1.25`) in **6 columns × 3 rows = all 18 owned cards visible
    without scrolling** on BOTH desktop `1920×1080` and compact phone landscape `915×412` @2x. Each card is framed by the
    user's official rarity frames stretched to the compact ratio (`assets/ui/frames/hero_card_1star.png` ~ `hero_card_7star.png`;
    R = 3★, SR = 4★/5★, SSR = 6★/7★). Cards show full-bleed portrait art (real `icon-512.png` art for 유키히메, existing
    illustrated art for 설화 · 하루, clean element-tinted placeholder silhouettes for the other 15 holders — zero broken
    images), star row top-left, element badge top-right, team badge (`I`~`V`, crown for `I`), favorite star toggle and a slim
    bottom scrim for `Lv.60 유키히메`.
  - **18 owned holders / 51-hero master roster** (`yukihime · himura · kaguya · seolhwa · haru · mizuha · tsukiyo · shirasaki ·
    sakura · kurone · aoi · momo · midori · kaede · akane · yukino · neko · nami`), every hero localized in ko · en · ja · tw with
    lobby dialogue lines (see Step 0.8 for the 33 reserve heroes in the Codex).
  - **Hero → Slot assignment flow**: click/tap a hero to highlight it (dock slots pulse gold), then click any Team Slot
    `I`~`V` to assign or swap; or click a slot first, then pick a hero. Swapping never duplicates a hero (the outgoing hero
    trades places with the incoming one).
  - **Bottom `현재 팀` dock**: ornate gold-trimmed strip with 5 medallion slots `I · II · III · IV · V` (leader crown on `I`),
    live **전투력** total, the generated **`팀 편성` / `TEAM EDIT`** crimson-rose-gold CTA (`roster_btn_team_cta.webp`, toggles a
    team-edit highlight mode) and a gold-trimmed **`상세 정보`** button that opens a clean hero detail modal (art, rarity,
    stars, element, level, power, team slot, derived base-stat bars, signature line — fully localized ko/en/ja/tw).
    **Slot I is the Lobby leader**: `teamSlots[0]` is live-synced to `localStorage` (`veldrin.lobby.v1`), the Lobby centre
    stage art, profile avatar and dialogue bubble — tapping `←` shows the new leader immediately.
  - **Persistence**: `veldrin.roster.v1` stores rarity / element / equipped filters, sort key + direction and favorites;
    `veldrin.lobby.v1` migrates older 3-slot teams to a clean 5-slot permutation (no duplicates).
  - **Localization**: every label, filter tab, sort option, empty state, aria-label and tooltip uses the existing `i18n`
    system (ko / en / ja / tw) with zero hardcoded Korean in EN.
  - **Explicitly excluded**: no VIP, no event banner, no limited-summon banner.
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
├─ js/heroes_data.js   51-HERO master roster (VELDRIN_HERO_DATA · codex #01–#51 · 5 tiers · 5 elements · 7 roles · 4-locale names/bios)
├─ js/heroes.js        HERO_ROSTER map, ART_SLOTS, veldrin.lobby.v1 state, setRepresentativeHero, procedural hero art
├─ js/codex.js         Step 0.8 Hero Codex (51-hero grid · filters · progress · Codex Hero Info Modal)
├─ js/lobby-fx.js      winter lobby Canvas 2D snow + blue foxfire embers + tap snow burst
├─ js/lobby.js         lobby HUD, hero stage, hero formation modal, menu drawer, notices, rename, energy timer
├─ js/app.js           state, view transitions (title ⇄ lobby), modals, fullscreen, safe-area scaling (title --fs · lobby --hu)
└─ assets/
   ├─ ui/               approved 17-asset global UI pack as WebP: btn_hero/gacha/shop/guild/adventure.webp,
   │                     ico_gold/gem/energy/mail/settings/menu/attendance/quest/friend/codex/ranking/chat.webp
   ├─ ui/pack544/       official 544-pack medallions + element tiles + tier crests (WebP): ico_gold/gem/settings/menu/
   │                     attendance/quest/friend/codex/ranking/chat/back/reset/lock.webp, el_fire/water/wind/light/dark.webp,
   │                     tier_ur/ssr/sr/r/n.webp (ui_491/490/489/488/487)
   ├─ ui/roster/        roster_tab_all/ur/ssr/sr/r/n.webp · roster_btn_team_cta.webp
   ├─ ui/frames/        official rarity card frames hero_card_1star.png ~ hero_card_7star.png (240×320)
   ├─ bg_title.webp (1920) · bg_title-960.webp · bg_title.jpg fallback
   ├─ logo.webp (1600×812 RGBA cut-out of the CI logo)
   ├─ icon-192.png · icon-512.png · apple-touch-icon.png · favicon-16.png
```

## Touch pass — Hero Roster buttons enlarged (6×3 grid untouched) + official 544 icon pack
- **Scope: controls only.** On compact landscape phones (`max-height: 600px`, e.g. `915×412` @2x — the real phone) every
  Hero Roster control is enlarged in `--hu` units while the hero card grid keeps its exact `125hu` width and `1.25` aspect
  (**6 × 3 = 18 cards, zero scroll, zero page overflow** on `740×360`, `844×390`, `915×412`, `1024×600`).
  The extra room comes from the previously unused right-side margin of the grid panel and the dead gap in the left rail.
- **Before → after at `915×412` (CSS px, hu = 0.8011):**
  - `← 로비` pill **24 → 34.4** · search **24 → 33.6** · `등급순` dropdown **24 → 33.6** · sort-direction arrow **24 → 33.6** · `18 / 24` pill **20.8 → 33.6**
  - Left rail **99.3 → 134.6** wide (+35.5%): rarity tabs `전체/SSR/SR/R` **20.3 → 32**, `속성/장착/정렬` rows **23.2 → 30.4**,
    `초기화` **21.6 → 30.4** — all four groups now fill the rail with no dead gap (rail content 330hu of 334.3hu available → 3.4px slack at 915×412, no rail scroll).
  - Bottom dock: team medals `I~V` **48.1 → 51.3** dia. · `팀 편성` CTA **215×49.7 → 277.5×64.1** · `상세 정보` **73×36.8 → 91.6×41.7**
  - Labels grew with their buttons (tab 10.4 → 12.8px, rail rows 9.2 → 11.2px, CTA 15.2 → 18.4px, `상세 정보` 10 → 12.4px, top pills 9.6 → 12px).
  - Font sizes are capped so all four locales fit without clipping (JA `並び替え / レア度順` included).
- **Official asset pack `veldrin_ui544` (`assets/ui/pack544/`, optimised WebP, ~250 KB total, zero AI generation):**
  - Element tiles `el_fire (ui_229) · el_water (ui_233) · el_wind (ui_232) · el_light (ui_235) · el_dark (ui_236)` — hero-card
    corner badge (`.rc-el`), the **속성 / Element** filter chips (`.chip-el`) and the hero detail modal element pill.
  - Resource medallions `ico_gold (ui_215) · ico_gem (ui_214)` — Lobby resource pills **and** the Roster Gold / Gem pills.
  - Utility medallions `ico_settings (ui_090) · ico_attendance (ui_223) · ico_quest (ui_219) · ico_friend (ui_093) ·
    ico_codex (ui_201) · ico_ranking (ui_225) · ico_chat (ui_096) · ico_menu (ui_186)`, plus the Roster `← 로비` arrow
    `ico_back (ui_184)` and `초기화` refresh `ico_reset (ui_187)`.
  - **Kept as-is**: the 5 illustrated custom buttons (`btn_hero/gacha/shop/guild/adventure.webp`), the 5 generated roster
    pieces (`roster_tab_all/ssr/sr/r.webp`, `roster_btn_team_cta.webp`), `ico_energy.webp` (no 544 match) and `ico_mail.webp`
    (`ui_089` has a baked yellow dot, so the existing clean envelope stays; the red dot is still the CSS `.hud-dot`).
- QA: `../_qa/capture_veldrin_roster.py` 84/84, `../_qa/capture_veldrin_ui_final.py` 69/69,
  `../_qa/check_roster_mobile_locales.py` 10/10 (EN/JA/TW compact fit, accordion chips, detail modal, 0 errors).
  Final mobile proof: `_qa/veldrin_roster_bigbtn_ultrawide.png` (`915×412` @2x KO); EN/JA/TW compact shots:
  `_qa/roster_mobile_en_915.png`, `_qa/roster_mobile_en_accordion.png`, `_qa/roster_mobile_detail_modal.png`.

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

Layout, art-mode badges, portrait, speech bubble and QC labels stay wired automatically. The same one-line slot works for
any of the 18 Step 0.7 roster ids (e.g. `ART_SLOTS.heroes.kaguya = 'assets/heroes/kaguya.webp'`) — roster cards, dock
medallions, portrait avatar and the Lobby stage all pick it up at once.

## Step 0.7 QA
`../_qa/capture_veldrin_roster.py` (untracked) drives the live/local build through the roster: 84 checks covering the
full-viewport transition, the 5 generated roster WebP assets served + used as rail-tab artwork, official frames per star tier,
6×3 = 18 cards visible without scroll and compact 1.25 aspect on both 1920×1080 and 915×412 @2x, rarity tabs (SSR/SR/R),
element/equipped/sort groups + typo fix, reset, Korean/English live search + empty state, sort + direction toggle,
favorites/filters/team persistence across reload, 팀 편성 team-edit toggle, 상세 정보 hero detail modal (KO + EN zero Korean),
hero→Slot I~V assign & swap (no duplicates), Slot I live-sync back to the Lobby hero + avatar, EN zero-Korean text, JA/TW
live text, compact 915×412 @2x layout (zero overflow/overlap), and zero console/page/request errors.
Deliverable screenshots in `_qa/`: `veldrin_roster_final_desktop.png`, `veldrin_roster_final_ultrawide.png`,
`veldrin_roster_final_en.png`, `veldrin_roster_detail_modal.png`, `veldrin_heroes_slot1_synced.png`.

## Step 0.8 QA
`_qa/capture_veldrin_codex51.py` (run with `--live` to target `https://jungho11111.github.io/veldrin/`) verifies 58 checks:
51 heroes (UR 3 · SSR 8 · SR 12 · R 14 · N 14), 18 owned (18/51 · 35 %), codex numbers #01–#51 complete, 4-locale fields,
3 approved WebP portraits loaded on Roster + Codex + modals, the 6 ornate rarity tabs (WebP background art naturalWidth > 0,
100% × 100% background-size) fitting 915×412 in one column with no clipping / rail scroll / page overflow, the 5 official
`tier_*.webp` crests in the tabs · codex filter tabs · both detail modals, the ornate padlock on unowned codex cards,
5 distinct tier frames (UR conic spin, SSR shimmer, SR/R/N static), team-medal tier rings, Lobby 도감 → Codex
with all 51 cards, rarity/element/owned filters, Codex Hero Info Modal (owned portrait hero + locked reserve hero),
desktop 1920×1080 6-column codex, EN locale 0 Korean on Lobby · Roster · Codex · modals, JA/TW compact fit,
0 console errors · 0 page errors · 0 failed requests.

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

## Step 0.10 — UI 544 Grand Visual Overhaul + fantasy serif type + UR/SSR 5 illustrations
- **5 user-approved UR/SSR high-res illustrations** (max 900px · WebP q88) wired into each hero's `illust` field:
  `illust_03_wandering_blade.webp` (#03 떠돌이 검사) · `illust_27_sakura_spirit.webp` (#27 벚꽃 정령) ·
  `illust_04_apprentice_miko.webp` (#04 견습 무녀) · `illust_05_master_ninja.webp` (#05 성인 닌자) ·
  `illust_18_deer_miko.webp` (#18 사슴 무녀). Roster / Codex detail modals open directly on the
  high-res `일러스트` view and the `SD 전신` toggle flips to `assets/heroes/sd/char_XX.webp`.
- **UI 544 ornate frames** (sources `veldrin_ui544/raw/`, cleaned of green chroma fringe, trimmed &
  optimised to `assets/ui/pack544/frames/`):
  `ui_154` → 9-slice panel frame `panel154.webp` + top crest `panel154_crest.webp` on the Roster grid,
  filter rail, team dock, Codex grid and both Detail Modal shells;
  `ui_165` → 3-slice dropdown `dd165_l/m/r` (속성 · 장착 · 정렬 · 등급순, baked gold chevron);
  `ui_166` → 3-slice search bar `search166_l/m/r` (baked magnifier);
  `ui_152` → pill `pill152_l/m/r/c` (초기화 · 18/51 counter · 일러스트/SD 전신 toggles);
  `ui_167` → button `btn167_l/m/r` (상세 정보 · 닫기); team CTA → `cta_l/m/r` (팀 편성 in modal);
  `ui_178` → diamond close plate `close178.webp`; `ui_158` → team slot ring `ring158.webp`;
  `ui_508–543` → 36 circular skill icons `skill_508..543.webp` mapped by role + element.
- **Typography**: Google Fonts `Cinzel` (600/700/900) + `Noto Serif KR` (600/700/900) with graceful
  serif fallback; champagne-gold gradient display headings + `text-shadow: 0 1px 2px rgba(0,0,0,.85)`.
- **QA**: `../_qa/capture_veldrin_ui544.py` (`--live` supported) — 44 checks + 4 deliverable screenshots
  (`veldrin_ui544_roster_ultrawide.png`, `veldrin_ui544_roster_desktop.png`,
  `veldrin_ui544_modal_deer_miko.png`, `veldrin_ui544_modal_wandering_en.png`).
