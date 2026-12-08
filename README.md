# 어닝렉산하우스 홈페이지

렉산 지붕·어닝·캐노피 시공 전문 어닝렉산하우스 정적 사이트. `node build.js` → `public/` (Vercel이 자동 빌드)

- `data.js` — 연락처(PHONE), 도메인(SITE), 네이버·구글 소유확인 코드, 시공 품목, 가이드, 시공 사례
- `know.js` — 지역 페이지 주제 글·질문 재료 (묶음마다 23개 유지, 지역마다 겹치지 않게 배정)
- `region/dongs.json` — 전국 행정동 3,559개 (vuski/admdongkor ver20261001 기준) → 시·도 / 시·군·구 / 읍·면·동 페이지 생성
- `style.css` — 디자인
- `img/type-{slug}.webp` — 품목 대표 사진(없으면 일러스트), `img/gallery/` — 시공 사진
- `static/` — 파비콘, OG 이미지
