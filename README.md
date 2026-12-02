# 어닝렉산하우스 홈페이지

렉산 지붕·어닝·캐노피 시공 전문 어닝렉산하우스 정적 사이트. `node build.js` → `public/` (Vercel이 자동 빌드)

- `data.js` — 연락처(PHONE), 도메인(SITE), 네이버·구글 소유확인 코드, 시공 품목, 가이드, 시공 사례
- `pool.js` — 지역 페이지 문장 풀 (페이지마다 다른 조합으로 유사 문서 방지)
- `region/dongs.json` — 전국 행정동 3,559개 (vuski/admdongkor ver20261001 기준) → 시·도 / 시·군·구 / 읍·면·동 페이지 생성
- `style.css` — 디자인
- `img/type-{slug}.webp` — 품목 대표 사진(없으면 일러스트), `img/gallery/` — 시공 사진
- `static/` — 파비콘, OG 이미지
