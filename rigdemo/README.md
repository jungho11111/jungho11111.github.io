# 🦴 치비 기사 — 파츠 분리 · 계층 본 리그 데모

`downloads/spine_chibi_knight_apose.png` (864×1152, A-포즈) 1장을 **8개 RGBA 파츠**로 분리하고
**9개 계층 본(Hierarchical Bone Rig)**으로 묶어 Canvas 2D로 애니메이션하는 웹 데모입니다.

- 라이브: https://jungho11111.github.io/rigdemo/

## 파츠 (8개, 뒤 → 앞 z-order)

| # | part | 설명 | 부착 본 | 피벗(원본 px) |
|---|------|------|---------|--------------|
| 1 | `cape` | 망토 (AI 풀 망토 + 원본에 보이던 망토 오버레이) | cape ← torso | (470, 505) 망토 상단 |
| 2 | `leg_back` | 오른쪽(뒤) 다리 | leg_back ← pelvis | (520, 795) 고관절 |
| 3 | `leg_front` | 왼쪽(앞) 다리 | leg_front ← pelvis | (382, 790) 고관절 |
| 4 | `torso` | 목/칼라·흉갑·벨트·태셋·타바드 | torso ← pelvis | (460, 716) 허리 |
| 5 | `arm_back` | 뒷팔(폴드론·건틀릿) | arm_back ← torso | (575, 558) 어깨 |
| 6 | `head` | 투구 + 얼굴 | head ← torso | (474, 492) 목 |
| 7 | `arm_front` | 앞팔(검 든 팔, 폴드론·건틀릿·손) | arm_front ← torso | (342, 552) 어깨 |
| 8 | `sword` | 은빛 대검 (AI 생성, 손에 쥔 rest 배치) | sword ← arm_front | (288, 768) 손목/그립 |

계층: `pelvis(루트) → torso → { head, arm_back, arm_front → sword, cape }`, `pelvis → { leg_front, leg_back }`

## 애니메이션
- **대기(Idle)** 2.6s 루프 — 숨쉬기, 어깨·머리 시차, 망토 물결
- **걷기(Walk)** 0.82s 루프 — 팔·다리 교차 스윙, 바운스, 망토 펄럭임
- **공격(Attack)** 1.0s — 뒤로 젖힘 → 돌진 + 어깨·손목 스냅 대검 휘두르기(검기 아크 + 히트스톱 + 스파크) → 복귀
- **스킬(Skill)** 1.5s — 점프 → 공중 대검 치켜듦 → 내려찍기(충격파 링 + 파편 + 화면 흔들림) → 착지
- **피격(Hit)** 0.65s — 뒤로 젖힘 + 빨간 플래시 + 미세 흔들림 → 복귀

토글: 속도(0.5×/1×/2×), 뼈대 보기, 파츠 분리(Exploded), 배경(다크/밝음/격자). 사운드는 WebAudio 합성(첫 터치에 unlock).

## 구성
- `index.html`, `style.css`, `js/app.js` — 의존성 없는 순수 Canvas 2D + WebAudio
- `assets/rig.json` — 파츠 배치/피벗/본 계층
- `assets/parts/*.png` — 투명 RGBA 파츠 (겹치는 관절 부위는 underlap 캡 포함)
