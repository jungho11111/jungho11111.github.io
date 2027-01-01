# CREDITS — 묵금록 · INK & GOLD M1

## 원본 아트 (사용자 확정·승인)
- `style_2_ink_brush.png` → ① 칠흑 천사 대검 → `hero_seraph.webp` / `_portrait.webp` (투명 컷아웃)
- `ink_hero_2_frost.png` → ② 빙결의 여제 → `hero_frost.webp`
- `ink_hero_3_dragon.png` → ③ 적염 용창 장군 → `hero_dragon.webp`
- `ink_hero_4_sword.png` → ④ 황금 동양 검선 · 백운 → `hero_sword.webp`
- `ink_hero_5_reaper.png` → ⑤ 심연의 사신 마도사 → `hero_reaper.webp`
- `ink_boss_dragon.png` → 🐉 재앙의 흑룡 → `boss_dragon.webp`

6장은 같은 먹빛 그라데이션 배경 위에 그려져 있어, 이미지 6장의 합의 배경 플레이트(`tools/plate.py`)를 복원한 뒤 OpenCV 플러드 필 + ISNet(onnxruntime, rembg 공개 모델을 로컬 추론 보조로만 사용)으로 알파를 분리했습니다. 원본 화풍은 픽셀 단위로 그대로 유지.

## 추가 생성 아트 (`images` 명령, 기존 원본을 `--edit` 레퍼런스로 사용)
- `bg_arena.webp` — 천상 수묵·금박 성곽 투기장 (빈 배경)
- `mob_shadow.webp` — 3.2등신 암흑 호위 무사
- `cutin_sword.webp` — 황금 동양 검선 궁극기 컷인 `만검귀종`
- `cutin_seraph.webp` — 칠흑 천사 궁극기 컷인 `칠흑의 심판`

## 코드·사운드
- 코드: HTML/CSS/Vanilla JS/Canvas 전부 오리지널 (외부 라이브러리 0)
- 사운드: WebAudio 절차 합성 (오디오 파일 없음)
- 폰트: 시스템 폰트 (Noto Serif/Sans CJK, Georgia, Trebuchet MS)
