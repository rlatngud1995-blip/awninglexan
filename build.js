// 어닝렉산하우스 정적 사이트 생성기 — node build.js → public/
const fs = require('fs');
const path = require('path');
const D = require('./data.js');
const K = require('./know.js');
const { SITE, BRAND, BRAND_EN, PHONE, PHONE_D, TYPES, GUIDES, GALLERY } = D;
const OUT = path.join(__dirname, 'public');
const IMG = path.join(__dirname, 'img');
const TODAY = new Date().toISOString().slice(0, 10);

// ---------- utils
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => String(s).replace(/<[^>]+>/g, '');
const sms = b => 'sms:' + PHONE + '?&body=' + encodeURIComponent(b);
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
function rng(seed) { let x = hash(seed) || 7; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
function shuffle(arr, seed) { const r = rng(String(seed)), a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const one = (arr, seed) => arr[hash(seed) % arr.length];
const has = f => fs.existsSync(path.join(IMG, f));
const pages = [];
const titles = new Map(), descs = new Map();
let CSSV = '';

// ---------- 한글 → 로마자 (URL 슬러그용, 국어의 로마자 표기법 단순화)
const RI = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const RV = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const RF = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
function roman(s) {
  let o = '';
  for (const ch of s) {
    const c = ch.codePointAt(0) - 0xac00;
    if (c >= 0 && c < 11172) { const i = Math.floor(c / 588), v = Math.floor((c % 588) / 28), f = c % 28; o += (i === 5 && o === '' ? 'r' : RI[i]) + RV[v] + RF[f]; }
    else if (/[0-9a-z]/i.test(ch)) o += ch.toLowerCase();
    else o += '-';
  }
  return o.replace(/^r/, 'r').replace(/-+/g, '-').replace(/^-|-$/g, '');
}
const SUFFIX = { '시': 'si', '군': 'gun', '구': 'gu', '동': 'dong', '읍': 'eup', '면': 'myeon', '가': 'ga' };
const slugOf = name => { const m = name.match(/^(.+?)(시|군|구|동|읍|면)$/); return m && m[1].length > 0 ? `${roman(m[1])}-${SUFFIX[m[2]]}` : roman(name); };
const slugUniq = (name, used) => { let s = slugOf(name), k = s, i = 2; while (used.has(k)) k = `${s}-${i++}`; used.add(k); return k; };

// ---------- illustrations (사진이 없을 때)
const A = '#f08a24', A2 = '#ffa94d', LT = '#ffd59e', LN = '#e8edf5', BG = '#161b23', BG2 = '#1b212b';
const ILL = {
  'lexan-roof': `<svg viewBox="0 0 200 220" fill="none" role="img" aria-label="벽에 고정한 렉산 테라스 지붕 일러스트"><rect x="14" y="30" width="44" height="170" fill="${BG2}" stroke="${LN}" stroke-width="2"/><path d="M58 60 186 92v10L58 70z" fill="${A}" fill-opacity=".35" stroke="${LT}" stroke-width="2"/><path d="M90 68v10M122 76v10M154 84v10" stroke="${LT}" stroke-opacity=".6"/><path d="M176 100v100" stroke="${LN}" stroke-width="4"/><path d="M182 100h10v6h-10" stroke="${A2}" stroke-width="2"/><path d="M8 200h186" stroke="${LN}" stroke-opacity=".4"/><g class="flow" stroke="${LT}" stroke-width="2" stroke-linecap="round"><path d="M90 20v24"/><path d="M130 14v30"/><path d="M168 24v28"/></g></svg>`,
  canopy: `<svg viewBox="0 0 200 220" fill="none" role="img" aria-label="현관문 위 렉산 캐노피 일러스트"><rect x="20" y="20" width="160" height="186" fill="${BG2}" stroke="${LN}" stroke-width="2"/><rect x="66" y="96" width="68" height="110" rx="2" fill="${BG}" stroke="${LN}" stroke-width="2"/><circle cx="122" cy="152" r="4" fill="${A2}"/><path d="M48 70h104l12 18H36z" fill="${A}" fill-opacity=".4" stroke="${LT}" stroke-width="2"/><path d="M52 70 40 88M148 70l12 18" stroke="${LN}" stroke-width="2"/><path d="M58 88l-10-18M142 88l10-18" stroke="${LT}" stroke-opacity=".5"/></svg>`,
  awning: `<svg viewBox="0 0 200 220" fill="none" role="img" aria-label="벽에 설치한 접이식 어닝 일러스트"><rect x="14" y="20" width="40" height="186" fill="${BG2}" stroke="${LN}" stroke-width="2"/><rect x="54" y="52" width="10" height="16" fill="${LN}"/><path d="M64 56 186 96v16L64 72z" fill="${A}"/><path d="M90 64v16M116 73v16M142 81v16M168 90v16" stroke="#fff" stroke-opacity=".55" stroke-width="7"/><path d="M186 112c-6 10-14 10-20 0-6 10-14 10-20 0" stroke="${A2}" stroke-width="2"/><path d="M64 72 176 104" stroke="${LT}" stroke-width="2"/><path d="M64 120 176 104" stroke="${LN}" stroke-width="2"/></svg>`,
  carport: `<svg viewBox="0 0 200 220" fill="none" role="img" aria-label="기둥형 주차장 렉산 지붕 일러스트"><path d="M10 64h180l-8 12H18z" fill="${A}" fill-opacity=".4" stroke="${LT}" stroke-width="2"/><path d="M26 76v124M174 76v124" stroke="${LN}" stroke-width="5"/><path d="M46 168c4-18 14-26 30-28h48c16 2 24 10 30 28v16H46z" fill="${BG2}" stroke="${LN}" stroke-width="2"/><circle cx="72" cy="186" r="11" fill="${BG}" stroke="${LN}" stroke-width="2"/><circle cx="130" cy="186" r="11" fill="${BG}" stroke="${LN}" stroke-width="2"/><path d="M8 200h184" stroke="${LN}" stroke-opacity=".4"/><g class="flow" stroke="${LT}" stroke-width="2" stroke-linecap="round"><path d="M50 14v30"/><path d="M100 8v36"/><path d="M150 14v30"/></g></svg>`,
  shade: `<svg viewBox="0 0 200 220" fill="none" role="img" aria-label="창문 위 고정식 차양 일러스트"><rect x="16" y="20" width="168" height="186" fill="${BG2}" stroke="${LN}" stroke-width="2"/><rect x="50" y="86" width="100" height="78" fill="${BG}" stroke="${LN}" stroke-width="2"/><path d="M100 86v78M50 125h100" stroke="${LN}" stroke-opacity=".5"/><path d="M40 62h120l12 18H28z" fill="${A}" fill-opacity=".45" stroke="${LT}" stroke-width="2"/><path d="M44 62 34 80M156 62l10 18" stroke="${LN}" stroke-width="2"/></svg>`,
  repair: `<svg viewBox="0 0 200 220" fill="none" role="img" aria-label="렉산 판 교체와 누수 보수 일러스트"><rect x="26" y="40" width="148" height="110" rx="4" fill="${A}" fill-opacity=".25" stroke="${LT}" stroke-width="2"/><path d="M75 40v110M125 40v110" stroke="${LN}" stroke-width="4"/><path d="M140 52l-10 22 12 8-14 26" stroke="${A2}" stroke-width="2.4" stroke-linecap="round"/><path d="M100 160c-8 12-8 20 0 24 8-4 8-12 0-24z" fill="${LT}"/><path d="M40 196h120" stroke="${LN}" stroke-opacity=".4"/></svg>`
};
const HERO_SVG = `<svg viewBox="0 0 560 560" fill="none" role="img" aria-label="벽에 고정한 렉산 지붕과 접이식 어닝 도면 일러스트">
<g stroke="${LT}" stroke-opacity=".3" stroke-width="1"><path d="M40 40h480M40 520h480M40 40v480M520 40v480" stroke-dasharray="2 6"/></g>
<rect x="70" y="110" width="120" height="390" fill="${BG}" stroke="${LN}" stroke-width="2.2"/>
<rect x="96" y="330" width="68" height="170" fill="${BG2}" stroke="${LN}" stroke-width="2"/><circle cx="150" cy="420" r="4" fill="${A2}"/>
<path d="M190 170 480 236v14L190 184z" fill="${A}" fill-opacity=".32" stroke="${LT}" stroke-width="2.2"/>
<path d="M248 183v14M306 196v14M364 209v14M422 222v14" stroke="${LT}" stroke-opacity=".55"/>
<path d="M466 250v250" stroke="${LN}" stroke-width="6"/><path d="M474 244h20v10h-20" stroke="${A2}" stroke-width="2.2"/><path d="M490 254v246" stroke="${A2}" stroke-width="2" stroke-dasharray="3 5"/>
<rect x="190" y="292" width="12" height="18" fill="${LN}"/><path d="M202 296 330 336v18L202 314z" fill="${A}"/><path d="M228 304v18M254 312v18M280 320v18M306 328v18" stroke="#fff" stroke-opacity=".5" stroke-width="8"/>
<g class="flow" stroke="${LT}" stroke-width="2.2" stroke-linecap="round"><path d="M260 70v80"/><path d="M320 80v80"/><path d="M380 92v80"/><path d="M440 104v80"/></g>
<path d="M40 500h480" stroke="${LN}" stroke-opacity=".5" stroke-width="2"/>
<g stroke="${LT}" stroke-width="1.4"><path d="M190 140 480 206"/><path d="M190 132v16M480 198v16"/></g>
<rect x="300" y="146" width="84" height="22" rx="4" fill="#0c0f14" transform="rotate(12.8 342 157)"/><text x="342" y="162" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="13" fill="${LT}" transform="rotate(12.8 342 157)">6,000 mm</text>
<g font-family="ui-monospace,Menlo,monospace" font-size="11" fill="#8d96a6"><text x="200" y="164">UV SIDE ↑</text><text x="420" y="276">GUTTER</text><text x="210" y="372">AWNING</text><text x="76" y="100">WALL</text></g>
</svg>`;
const LOGO_SVG = `<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="${A}"/><path d="M7 15 33 21v4L7 19z" fill="#fff"/><path d="M11 19v13M29 23v9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M15 9c2-3 8-3 10 0" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const TDESC = {
  'lexan-roof': '테라스·옥상·마당 렉산 지붕 설치. 벽 고정 편지붕과 독립형 구조, 판 종류와 물받이까지 현장에 맞춰 시공합니다.',
  canopy: '현관·출입문·상가 입구 렉산 캐노피 설치. 비 들이침을 막고 외관에 맞는 프레임으로 시공합니다. 어닝렉산하우스',
  awning: '접이식 어닝 설치·원단 교체, 수동 어닝 전동 전환. 카페·식당·주택 테라스 어닝 전문 어닝렉산하우스.',
  carport: '주차장 렉산 지붕(카포트) 설치. 차량 대수와 바닥 상태에 맞춰 기둥과 보를 세우고 렉산으로 덮습니다.',
  shade: '창문 차양, 실외기 차양, 베란다 고정식 차양 설치. 비 들이침과 햇빛을 줄여 줍니다. 어닝렉산하우스',
  repair: '변색·파손된 렉산 판 교체와 지붕 누수 보수. 조인트·실리콘·후레싱 재시공으로 비 새는 지붕을 고칩니다.'
};
const TTITLE = {
  'lexan-roof': `렉산 지붕 설치, 테라스·옥상 구조와 경사 | ${BRAND}`, canopy: `현관 캐노피, 비 들이침 막는 폭 정하기 | ${BRAND}`, awning: `접이식 전동 어닝과 원단 교체 | ${BRAND}`,
  carport: `카포트·주차장 지붕 기둥 세우기 | ${BRAND}`, shade: `창문 차양·실외기 덮개 고정 시공 | ${BRAND}`, repair: `렉산 판 교체와 지붕 누수 보수 | ${BRAND}`
};
const typeImg = t => has(`type-${t.slug}.webp`) ? `/img/type-${t.slug}.webp` : null;
const typeVisual = (t, alt, eager) => typeImg(t) ? `<img src="${typeImg(t)}" alt="${esc(alt)}" width="640" height="800" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>` : ILL[t.slug] || HERO_SVG;

// ---------- areas (전국 시·도 → 시·군·구 → 읍·면·동)
const SIDO_META = {
  '서울특별시': ['서울', 'seoul'], '부산광역시': ['부산', 'busan'], '대구광역시': ['대구', 'daegu'], '인천광역시': ['인천', 'incheon'],
  '전남광주통합특별시': ['전남광주', 'jeonnam-gwangju'], '대전광역시': ['대전', 'daejeon'], '울산광역시': ['울산', 'ulsan'], '세종특별자치시': ['세종', 'sejong'],
  '경기도': ['경기', 'gyeonggi'], '강원특별자치도': ['강원', 'gangwon'], '충청북도': ['충북', 'chungbuk'], '충청남도': ['충남', 'chungnam'],
  '전북특별자치도': ['전북', 'jeonbuk'], '경상북도': ['경북', 'gyeongbuk'], '경상남도': ['경남', 'gyeongnam'], '제주특별자치도': ['제주', 'jeju']
};
const ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, 'region', 'dongs.json'), 'utf8'));
const AREAS = [], SIDO = [];
const mk = o => (AREAS.push(o), o);
const isMetro = full => /(특별시|광역시)$/.test(full);
{
  const sidoMap = new Map();
  for (const full of Object.keys(SIDO_META)) { const [short, slug] = SIDO_META[full]; const s = mk({ path: `/area/${slug}/`, name: short, label: short, full, level: 'sido', children: [], used: new Set() }); sidoMap.set(full, s); SIDO.push(s); }
  const nodeOf = new Map();
  const child = (parent, key, make) => { if (!nodeOf.has(key)) { const n = make(); parent.children.push(n); nodeOf.set(key, n); } return nodeOf.get(key); };
  for (const [sidoFull, sggRaw, dong, code, lat, lng] of ROWS) {
    const s = sidoMap.get(sidoFull); if (!s) throw new Error('알 수 없는 시도: ' + sidoFull);
    let parent = s, labelBase;
    if (sidoFull === '세종특별자치시') { labelBase = '세종'; }
    else {
      const m = sggRaw.match(/^(.+시)(.+구)$/);
      const siName = m ? m[1] : sggRaw;
      const siShort = siName.replace(/[시군]$/, '');
      const gwangjuGu = sidoFull === '전남광주통합특별시' && /구$/.test(siName);
      const siLabel = isMetro(sidoFull) || gwangjuGu ? `${gwangjuGu ? '광주' : s.name} ${siName}` : siName;
      const si = child(s, sidoFull + '|' + siName, () => mk({ path: `${s.path}${slugUniq(siName, s.used)}/`, name: siName, label: siLabel, short: siShort, full: `${sidoFull} ${siName}`, level: /군$/.test(siName) ? 'gun' : /구$/.test(siName) ? 'gu' : 'si', parent: s, children: [], used: new Set() }));
      parent = si; labelBase = isMetro(sidoFull) || gwangjuGu ? siLabel : (/시$/.test(siName) ? siShort : siName);
      if (m) {
        const gu = m[2];
        parent = child(si, sidoFull + '|' + sggRaw, () => mk({ path: `${si.path}${slugUniq(gu, si.used)}/`, name: gu, label: `${siShort} ${gu}`, full: `${sidoFull} ${siName} ${gu}`, level: 'gu', parent: si, children: [], used: new Set() }));
        labelBase = `${siShort} ${gu}`;
      }
    }
    parent.used = parent.used || new Set();
    const d = mk({ path: `${parent.path}${slugUniq(dong, parent.used)}/`, name: dong, label: `${labelBase} ${dong}`, full: `${parent.full} ${dong}`, level: 'dong', rural: /[읍면]$/.test(dong), parent, lat, lng, code });
    parent.children.push(d);
  }
  // 같은 이름(예: 강원 고성군 / 경남 고성군) 라벨 충돌 시 시·도 붙이기
  const cnt = new Map(); AREAS.forEach(a => cnt.set(a.label, (cnt.get(a.label) || 0) + 1));
  AREAS.forEach(a => { if (cnt.get(a.label) > 1) { let x = a; while (x.parent) x = x.parent; a.label = `${x.name} ${a.label}`; } });
  // 시·군 라벨 충돌이 하위 동 라벨에도 반영되도록 재계산
  AREAS.filter(a => a.level === 'dong').forEach(a => { const p = a.parent; if (p.level !== 'sido' && !a.label.startsWith(p.label.split(' ')[0]) && cnt.get(p.label.replace(/^\S+ /, '')) > 1) a.label = `${p.label} ${a.name}`; });
}
const DONGS = AREAS.filter(a => a.level === 'dong');
// 주변 동 (중심점 거리 기준)
const km = (a, b) => { const R = 6371, t = Math.PI / 180, dl = (b.lat - a.lat) * t, dg = (b.lng - a.lng) * t; const h = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
for (const d of DONGS) {
  const near = [];
  for (const o of DONGS) { if (o === d || Math.abs(o.lat - d.lat) > .15 || Math.abs(o.lng - d.lng) > .18) continue; near.push([km(d, o), o]); }
  near.sort((a, b) => a[0] - b[0]); d.near = near.slice(0, 6);
}
const unit = a => a.level === 'sido' ? (a.full === '세종특별자치시' ? '읍·면·동' : '시·군·구') : '읍·면·동';
const countDong = a => a.level === 'dong' ? 1 : a.children.reduce((s, c) => s + countDong(c), 0);

// ---------- layout
function head(o) {
  if (titles.has(o.title)) throw new Error('중복 title: ' + o.title + ' @ ' + o.path + ' & ' + titles.get(o.title));
  if (descs.has(o.desc)) throw new Error('중복 description @ ' + o.path + ' & ' + descs.get(o.desc));
  if (!o.noindex && [...o.desc].length > 90) throw new Error('설명 90자 초과(' + [...o.desc].length + '): ' + o.path);
  titles.set(o.title, o.path); descs.set(o.desc, o.path);
  pages.push({ path: o.path, title: o.title, desc: o.desc, noindex: o.noindex });
  const og = SITE + (o.image || '/og.png');
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
${o.noindex ? '<meta name="robots" content="noindex,follow">' : `<link rel="canonical" href="${SITE}${o.path}">\n<meta name="robots" content="index,follow,max-image-preview:large">`}
${D.NAVER_VERIFY ? `<meta name="naver-site-verification" content="${esc(D.NAVER_VERIFY)}">\n` : ''}${D.GOOGLE_VERIFY ? `<meta name="google-site-verification" content="${esc(D.GOOGLE_VERIFY)}">\n` : ''}${o.geo ? `<meta name="geo.region" content="KR">\n<meta name="geo.placename" content="${esc(o.geo.name)}">\n<meta name="geo.position" content="${o.geo.lat};${o.geo.lng}">\n` : ''}<meta property="og:type" content="${o.ogType || 'website'}">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:url" content="${SITE}${o.path}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:image" content="${og}">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0c0f14">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="${BRAND}" href="${SITE}/rss.xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/style.css?v=${CSSV}">
${(o.ld || []).map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('\n')}
</head>
<body>
<header class="hd"><div class="wrap">
  <a href="/" class="logo" aria-label="${BRAND} 홈">${LOGO_SVG}<span><b>${BRAND}</b><small>${BRAND_EN}</small></span></a>
  <nav class="nav" aria-label="주요 메뉴"><a href="/service/">시공 품목</a><a href="/#process">진행 과정</a><a href="/area/">시공 지역</a><a href="/guide/">렉산·어닝 가이드</a><a href="/#faq">자주 묻는 질문</a></nav>
  <a href="tel:${PHONE}" class="tel" aria-label="전화 상담 ${PHONE_D}"><i></i>${PHONE_D}</a>
</div></header>
<main>`;
}
function foot(body) {
  return `</main>
<footer class="ft"><div class="wrap">
  <div class="ftg">
    <div><a href="/" class="logo">${LOGO_SVG}<span><b style="color:#fff">${BRAND}</b><small>${BRAND_EN}</small></span></a>
      <p style="margin-top:18px">렉산 지붕·어닝·캐노피 시공 전문<br>대표번호 <a href="tel:${PHONE}" style="color:#fff;font-weight:800">${PHONE_D}</a><br>상담 ${D.HOURS}</p></div>
    <div><h4>시공 품목</h4><ul>${TYPES.map(t => `<li><a href="/service/${t.slug}/">${t.name}</a></li>`).join('')}</ul></div>
    <div><h4>가이드</h4><ul>${GUIDES.map(g => `<li><a href="/guide/${g.slug}/">${g.short}</a></li>`).join('')}</ul></div>
    <div><h4>시공 지역</h4><ul>${SIDO.map(s => `<li><a href="${s.path}">${s.full}</a></li>`).join('')}<li><a href="/area/">전체 지역 보기</a></li></ul></div>
  </div>
  <div class="cp"><span>© ${BRAND} · 렉산·어닝 시공 전문</span><span><a href="/sitemap.xml">사이트맵</a> · <a href="/rss.xml">RSS</a></span></div>
</div></footer>
<nav class="mb" aria-label="빠른 상담"><a href="${esc(sms(body || `[${BRAND} 견적]\n지역: \n(현장 사진 첨부)`))}">문자 견적</a><a href="tel:${PHONE}">전화 상담</a></nav>
</body>
</html>
`;
}
const BIZ_ID = SITE + '/#business';
const BIZ = areaServed => ({
  '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', '@id': BIZ_ID, name: BRAND, url: SITE + '/', telephone: D.PHONE_INTL,
  image: SITE + '/og.png', logo: SITE + '/icon-512.png',
  description: '렉산(폴리카보네이트) 지붕, 접이식 어닝, 캐노피, 주차장 지붕, 고정식 차양 시공과 렉산 교체·누수 보수.',
  areaServed, knowsAbout: ['렉산 지붕', '폴리카보네이트 지붕', '테라스 지붕', '어닝 설치', '전동 어닝', '렉산 캐노피', '주차장 지붕', '카포트', '창문 차양', '렉산 누수 보수'],
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '09:00', closes: '21:00' }],
  hasOfferCatalog: { '@type': 'OfferCatalog', name: '렉산·어닝 시공', itemListElement: TYPES.map(t => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: t.name, url: `${SITE}/service/${t.slug}/` } })) }
});
const ALL_KR = SIDO.map(s => ({ '@type': 'AdministrativeArea', name: s.full }));
const FAQLD = f => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: f.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });
const CRUMB = l => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: l.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + p })) });
const crumbHtml = l => `<nav class="crumb" aria-label="현재 위치">${l.map(([n, p], i) => i < l.length - 1 ? `<a href="${p}">${esc(n)}</a><i>/</i>` : `<span aria-current="page">${esc(n)}</span>`).join('')}</nav>`;
const faqHtml = f => `<div class="faq">${f.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</div>`;
const FIN = (lead, body) => `<section class="fin"><div class="wrap"><span class="ey">Contact</span><h2 style="margin-top:18px">${lead}</h2><a href="tel:${PHONE}" class="big">${PHONE_D}</a><p>상담 ${D.HOURS}</p><div class="cta"><a class="btn btn-g ar" href="${esc(sms(body))}">현장 사진 보내고 견적받기</a><a class="btn btn-o" href="tel:${PHONE}">전화 상담</a></div></div></section>`;
const STEPS = [['사진 상담', '설치할 공간 전체 사진과 대략적인 크기를 문자로 보내 주세요.'], ['방식 안내', '벽체·바닥·배수 방향을 보고 구조 방식과 판 종류, 시공 범위를 안내합니다.'], ['실측·설치', '현장 실측 후 구조를 세우고 렉산 판이나 어닝을 시공합니다.'], ['마감·확인', '이음부와 물받이를 마감하고 함께 확인합니다.']];
const FLOW = `<ol class="flow2">${STEPS.map(([a, b], i) => `<li><i></i><em>STEP 0${i + 1}</em><b>${a}</b><span>${b}</span></li>`).join('')}</ol>`;
const galHtml = list => `<div class="ba">${list.map(g => `<figure><img src="/img/gallery/${g.file}" alt="${BRAND} ${esc(g.title)} 시공 사진" width="1400" height="700" loading="lazy"><figcaption><b>${esc(g.title)}</b><span>${esc(g.note)}</span></figcaption></figure>`).join('')}</div>`;
function write(p, html) { const f = path.join(OUT, p, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); }

// ---------- MAIN
function main() {
  const faqs = [
    ['견적은 어떻게 받나요?', `설치할 공간 전체 사진, 대략적인 가로·세로 길이, 주소를 ${PHONE_D}로 문자 보내 주세요. 구조 방식과 시공 범위를 먼저 안내합니다.`],
    ['어느 지역까지 시공하나요?', '전국 시·군·구와 읍·면·동 단위로 출장 시공합니다. 지역별 안내는 <a href="/area/">시공 지역</a>에서 확인할 수 있습니다.'],
    ['렉산과 유리, 무엇이 다른가요?', '렉산(폴리카보네이트)은 유리보다 가볍고 충격에 강해 지붕과 캐노피에 많이 씁니다. 판 종류와 두께는 <a href="/guide/lexan-types/">렉산 종류·두께 가이드</a>에서 볼 수 있습니다.'],
    ['어닝은 수동과 전동 중 무엇이 좋나요?', '자주 쓰거나 폭이 넓으면 전동, 가끔 쓰거나 폭이 좁으면 수동이 잘 맞습니다. <a href="/guide/awning-choose/">어닝 고르는 법</a>'],
    ['기존 렉산 지붕에서 비가 새요.', '구조가 괜찮다면 판 교체와 조인트·실리콘 재시공으로 보수할 수 있습니다. <a href="/service/repair/">렉산 교체·누수 보수</a>'],
    ['상담 시간은요?', `전화·문자 상담은 ${D.HOURS} 가능합니다.`]
  ];
  const body = `[${BRAND} 견적]\n시공: \n지역: \n크기(가로x세로): \n(현장 사진 첨부)`;
  const NEED = [['테라스·마당 지붕', '비 오는 날도 쓰고 싶어요'], ['현관·출입문 캐노피', '문 앞으로 비가 들이쳐요'], ['어닝 설치·교체', '햇볕 가리는 차양이 필요해요'], ['주차장 지붕', '차에 눈·비가 쌓여요'], ['창문·실외기 차양', '창틀로 비가 들어와요'], ['렉산 교체·누수', '지붕이 변색되고 새요']];
  const dongN = DONGS.length;
  let h = head({
    path: '/', title: `${BRAND} | 렉산 지붕·어닝·캐노피 시공 전문 — 전국 출장`,
    desc: `렉산 지붕·어닝 전문 ${BRAND}. 테라스 지붕, 현관 캐노피, 접이식 어닝, 주차장 지붕을 전국 읍·면·동까지 출장 시공합니다.`,
    ld: [BIZ(ALL_KR), { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '/#website', name: BRAND, url: SITE + '/', inLanguage: 'ko-KR', publisher: { '@id': BIZ_ID } }, FAQLD(faqs)]
  });
  h += `
<section class="hero"><div class="wrap">
  <div class="hg">
    <div>
      <span class="ey">Lexan Roof &amp; Awning</span>
      <h1>비는 막고,<br><em>빛은</em><br>들입니다.</h1>
      <p class="sub">테라스 렉산 지붕부터 현관 캐노피, 접이식 어닝, 주차장 지붕까지. 렉산과 어닝만 다루는 팀이 구조부터 물길까지 잡아 시공합니다.</p>
      <div class="cta"><a class="btn btn-g ar" href="${esc(sms(body))}">현장 사진 보내고 견적받기</a><a class="btn btn-o" href="tel:${PHONE}">${PHONE_D}</a></div>
      <div class="spec" aria-label="업체 정보"><div><span>상담</span><b>09–21</b></div><div><span>견적</span><b>사진</b></div><div><span>시공 품목</span><b>${TYPES.length}<small>종</small></b></div><div><span>출장 지역</span><b>전국</b></div></div>
    </div>
    <div class="hv">${HERO_SVG}</div>
  </div>
  <div class="strip" aria-hidden="true"><div>${[0, 1].map(() => TYPES.map(t => `<span><b>${t.en.toUpperCase()}</b>${t.name}</span>`).join('') + '<span><b>GUTTER</b>물받이 마감</span><span><b>UV</b>자외선 코팅판</span>').join('')}</div></div>
</div></section>

${GALLERY.length ? `<section id="works"><div class="wrap"><span class="ey">Works</span><h2 class="h">직접 시공한 현장</h2>${galHtml(GALLERY)}</div></section>` : ''}

<section${GALLERY.length ? ' class="st0"' : ''} id="start"><div class="wrap">
  <span class="ey">01 · Quick check</span><h2 class="h">어떤 공간을<br>덮고 싶으세요?</h2><p class="lead">원하는 시공을 고르고 지역을 적으면 견적 문자가 자동으로 작성됩니다. 현장 사진만 첨부해서 보내 주세요.</p>
  <div class="pick" role="group" aria-label="시공 선택">${NEED.map(([a, b], i) => `<button type="button" aria-pressed="${i === 0}" data-v="${esc(a)}"><b>${a}</b><small>${b}</small></button>`).join('')}</div>
  <div class="pick-go"><p>선택한 시공: <b id="sv">${NEED[0][0]}</b></p><label for="ar" class="sr">지역</label><input id="ar" type="text" placeholder="지역 (예: 천안시 불당동)" autocomplete="address-level2"><a id="go" class="btn btn-k ar" href="sms:${PHONE}">문자 견적 보내기</a></div>
</div></section>

<section class="dk" id="types"><div class="wrap">
  <div class="hrow"><div><span class="ey">02 · Services</span><h2 class="h">공간에 맞춰<br>다르게 시공합니다</h2><p class="lead">위치와 용도마다 확인할 부분이 다릅니다. 필요한 시공을 눌러 보세요.</p></div><a class="btn btn-o ar" href="/guide/lexan-types/">렉산 판 고르는 법</a></div>
  <div class="types">${TYPES.map((t, i) => `<a class="tc" href="/service/${t.slug}/"><div class="ill"><span class="order"><i>${String(i + 1).padStart(2, '0')}</i></span>${typeVisual(t, `${BRAND} ${t.name} 시공`)}</div><div class="tx"><small>${t.en.toUpperCase()}</small><h3>${t.name}</h3><p>${t.lead}</p></div></a>`).join('')}</div>
  <div class="why">
    <div><span class="n">01 / FOCUS</span><h3>렉산·어닝만 합니다</h3><p>지붕과 차양만 다루기 때문에 현장 판단이 빠르고 정확합니다.</p></div>
    <div><span class="n">02 / WATER</span><h3>물길까지 봅니다</h3><p>경사와 물받이, 벽 마감까지 정해 누수와 이웃 불편을 줄입니다.</p></div>
    <div><span class="n">03 / BRIEF</span><h3>먼저 설명합니다</h3><p>구조 방식, 판 종류, 작업 범위를 시공 전에 먼저 안내합니다.</p></div>
    <div><span class="n">04 / CARE</span><h3>끝까지 확인합니다</h3><p>고정 상태와 이음부, 물받이 마감까지 고객과 함께 확인하고 마무리합니다.</p></div>
  </div>
</div></section>

<section id="process"><div class="wrap"><span class="ey">03 · Process</span><h2 class="h">사진 한 장에서<br>마감 확인까지</h2>${FLOW}</div></section>

<section class="st0" id="guide"><div class="wrap">
  <div class="hrow"><div><span class="ey">04 · Guide</span><h2 class="h">시공 전에<br>읽어 보세요</h2></div><a class="btn btn-l ar" href="/guide/">가이드 전체</a></div>
  <div class="gd">${GUIDES.slice(0, 3).map(g => `<a href="/guide/${g.slug}/"><small>GUIDE</small><h3>${g.title}</h3><p>${g.desc}</p></a>`).join('')}</div>
</div></section>

<section class="dk" id="area"><div class="wrap">
  <div class="hrow"><div><span class="ey">05 · Service area</span><h2 class="h">전국 ${dongN.toLocaleString()}개<br>읍·면·동 출장</h2></div><a class="btn btn-o ar" href="/area/">전체 지역</a></div>
  <div class="ag">${SIDO.map(s => `<div class="ab"><h3><a href="${s.path}">${s.full}</a><small>${s.children.length}개 ${unit(s)}</small></h3><div class="lk">${s.children.map(c => `<a href="${c.path}">${c.name}</a>`).join('')}</div></div>`).join('')}</div>
</div></section>

<section id="faq"><div class="wrap"><span class="ey">06 · FAQ</span><h2 class="h">자주 묻는 질문</h2>${faqHtml(faqs)}</div></section>
${FIN('비 걱정, 햇볕 걱정<br>지금 상담하세요.', body)}
<script>
(function(){var P='${PHONE}',b=document.querySelectorAll('.pick button'),sv=document.getElementById('sv'),ar=document.getElementById('ar'),go=document.getElementById('go'),v=b[0].dataset.v;
function u(){go.href='sms:'+P+'?&body='+encodeURIComponent('[${BRAND} 견적]\\n시공: '+v+'\\n지역: '+(ar.value.trim()||'')+'\\n크기(가로x세로): \\n(현장 사진 첨부)')}
b.forEach(function(x){x.addEventListener('click',function(){b.forEach(function(y){y.setAttribute('aria-pressed',y===x)});v=x.dataset.v;sv.textContent=v;u()})});ar.addEventListener('input',u);u()})();
</script>
` + foot(body);
  write('/', h);
}

// ---------- SERVICES
function typeIndex() {
  const p = '/service/', cr = [['홈', '/'], ['시공 품목', p]];
  let h = head({ path: p, title: `시공 품목 — 렉산 지붕·캐노피·어닝·주차장 지붕·차양·보수 | ${BRAND}`, desc: '렉산 지붕, 렉산 캐노피, 접이식 어닝, 주차장 지붕, 고정식 차양, 렉산 교체·누수 보수까지 품목별 안내.', ld: [CRUMB(cr)] });
  h += `<section class="sh"><div class="wrap">${crumbHtml(cr)}<h1>공간별<br><em>시공 안내</em></h1><p class="sub">덮고 싶은 공간과 비슷한 품목을 골라 보세요. 품목마다 확인할 부분과 시공 포인트가 다릅니다.</p></div></section>
<section style="padding-top:64px"><div class="wrap"><div class="types" style="margin-top:0">${TYPES.map(t => `<a class="tc" href="/service/${t.slug}/"><div class="ill">${typeVisual(t, `${BRAND} ${t.name}`)}</div><div class="tx"><small>${t.en.toUpperCase()}</small><h3>${t.name}</h3><p>${t.lead}</p></div></a>`).join('')}</div></div></section>
${FIN('어떤 방식이 맞을지<br>사진으로 물어보세요.', `[${BRAND} 견적]\n(현장 사진 첨부)`)}` + foot();
  write(p, h);
}
function typePage(t) {
  const p = `/service/${t.slug}/`, cr = [['홈', '/'], ['시공 품목', '/service/'], [t.name, p]];
  const faqs = t.faq;
  const body = `[${BRAND} ${t.name} 견적]\n지역: \n크기(가로x세로): \n(현장 사진 첨부)`;
  const areaPick = shuffle(AREAS.filter(a => a.level !== 'sido' && a.level !== 'dong'), 'tp' + t.slug).slice(0, 20);
  const gal = GALLERY.filter(g => g.type === t.slug);
  let h = head({
    path: p, title: TTITLE[t.slug], desc: TDESC[t.slug], image: typeImg(t),
    ld: [CRUMB(cr), FAQLD(faqs), { '@context': 'https://schema.org', '@type': 'Service', name: t.name, serviceType: t.name, description: t.lead, url: SITE + p, provider: { '@id': BIZ_ID }, areaServed: ALL_KR }]
  });
  h += `<section class="sh"><div class="wrap shg"><div>${crumbHtml(cr)}<h1>${t.name},<br><em>딱 맞게</em> 시공합니다</h1><p class="sub">${t.lead}</p><div class="cta"><a class="btn btn-g ar" href="${esc(sms(body))}">${t.short} 견적받기</a><a class="btn btn-o" href="tel:${PHONE}">${PHONE_D}</a></div></div><div class="shv">${typeVisual(t, `${BRAND} ${t.name} 시공`, true)}</div></div></section>
${gal.length ? `<section style="padding-top:80px;padding-bottom:0"><div class="wrap"><span class="ey">Works</span><h2 class="h">${t.short} 시공 사례</h2>${galHtml(gal)}</div></section>` : ''}
<section style="padding-top:80px"><div class="wrap art"><div class="body">
  <h2>${t.name}, 이렇게 시공합니다</h2>${t.body.map(x => `<p>${x}</p>`).join('')}
  <h2>상담 전에 확인할 세 가지</h2><ul class="chk" style="grid-template-columns:1fr">${t.check.map(x => `<li>${x}</li>`).join('')}</ul>
  <p><a href="/#process">상담부터 마감까지 진행 과정 보기 →</a></p>
  <h2>${t.short} 자주 묻는 질문</h2>${faqHtml(faqs)}
</div><aside class="aside"><div class="card-k"><h3>${t.short} 견적</h3><a class="btn btn-g" href="${esc(sms(body))}">문자 보내기</a></div>
<div class="card-w"><h3>다른 시공 품목</h3><ul>${TYPES.filter(x => x !== t).map(x => `<li><a href="/service/${x.slug}/">${x.name}</a></li>`).join('')}</ul></div>
<div class="card-w"><h3>관련 가이드</h3><ul>${GUIDES.map(g => `<li><a href="/guide/${g.slug}/">${g.short}</a></li>`).join('')}</ul></div></aside></div></section>
<section class="st0"><div class="wrap"><span class="ey">Area</span><h2 class="h">${t.short} 시공 지역</h2><div class="ll">${areaPick.map(a => `<a href="${a.path}">${a.label}</a>`).join('')}<a href="/area/" class="on">전체 지역 →</a></div></div></section>` + foot(body);
  write(p, h);
}

// ---------- GUIDES
function guideIndex() {
  const p = '/guide/', cr = [['홈', '/'], ['가이드', p]];
  let h = head({ path: p, title: `렉산·어닝 가이드 — 판 종류·어닝 선택·누수·관리 | ${BRAND}`, desc: '렉산 지붕과 어닝을 설치하기 전에 알아 두면 좋은 정보. 판 종류와 두께, 어닝 선택, 누수 원인, 관리법.', ld: [CRUMB(cr)] });
  h += `<section class="sh"><div class="wrap">${crumbHtml(cr)}<h1>알고 설치하면<br><em>오래 갑니다</em></h1><p class="sub">렉산 지붕과 어닝을 고민할 때 가장 많이 묻는 질문을 주제별로 정리했습니다.</p></div></section>
<section style="padding-top:64px"><div class="wrap"><div class="gd" style="margin-top:0">${GUIDES.map(g => `<a href="/guide/${g.slug}/"><small>GUIDE</small><h3>${g.title}</h3><p>${g.desc}</p></a>`).join('')}</div></div></section>` + foot();
  write(p, h);
}
function guidePage(g, i) {
  const p = `/guide/${g.slug}/`, cr = [['홈', '/'], ['가이드', '/guide/'], [g.short, p]];
  const body = `[${BRAND} 상담]\n(현장 사진 첨부)`;
  let h = head({
    path: p, title: `${g.title} | ${BRAND}`, desc: g.desc, ogType: 'article',
    ld: [CRUMB(cr), { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.desc, inLanguage: 'ko-KR', datePublished: '2026-12-02', dateModified: TODAY, image: SITE + '/og.png', author: { '@type': 'Organization', name: BRAND, url: SITE + '/' }, publisher: { '@id': BIZ_ID }, mainEntityOfPage: SITE + p }]
  });
  h += `<section class="sh" style="padding-bottom:72px"><div class="wrap">${crumbHtml(cr)}<span class="ey" style="margin-top:22px">Guide ${String(i + 1).padStart(2, '0')}</span><h1 style="font-size:clamp(30px,4.4vw,52px);max-width:900px">${g.title}</h1><p class="sub">${g.desc}</p></div></section>
<section style="padding-top:72px"><div class="wrap art"><article class="body">
  <div class="sum"><b>핵심 요약</b><ul>${g.sections.map(s => `<li>${s[0]}</li>`).join('')}</ul></div>
  ${g.sections.map(([a, b]) => `<h2>${a}</h2><p>${b}</p>`).join('')}
</article><aside class="aside"><div class="card-k"><h3>사진으로 바로 확인</h3><a class="btn btn-g" href="${esc(sms(body))}">문자 보내기</a></div>
<div class="card-w"><h3>다른 가이드</h3><ul>${GUIDES.filter(x => x !== g).map(x => `<li><a href="/guide/${x.slug}/">${x.short}</a></li>`).join('')}</ul></div>
<div class="card-w"><h3>시공 품목</h3><ul>${TYPES.map(x => `<li><a href="/service/${x.slug}/">${x.name}</a></li>`).join('')}</ul></div></aside></div></section>
` + foot(body);
  write(p, h);
}

// ---------- AREA pages
// ---------- 한국어 조사
const bat = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 !== 0; };
const J = (w, a, b) => w + (bat(w) ? a : b);
const first = t => t.split(/(?<=[.])\s/)[0];
const kmT = d => (d < 10 ? d.toFixed(1) : String(Math.round(d))) + 'km';
// ---------- 지역마다 겹치지 않는 주제 배정: 어떤 두 지역을 비교해도 네 주제(a·b·c·d) 중 최대 두 개까지만 같습니다.
function assign(i) {
  const q = K.a.length, c0 = i % q, c1 = Math.floor(i / q) % q, c2 = Math.floor(i / (q * q)) % q, at = x => (c0 + c1 * x + c2 * x * x) % q;
  return [K.a[at(1)], K.b[at(2)], K.c[at(3)], K.d[at(4)]];
}
const fit = (list, seed, max) => shuffle(list, seed).find(t => [...t].length <= max);

function areaPage(a, index) {
  const seed = a.path, n = a.label, full = a.full, sido = a.level === 'sido', dong = a.level === 'dong';
  const [A1, B1, C1, D1] = assign(index);
  const [m, sub] = hash(seed + 'm') % 2 ? [A1, B1] : [B1, A1];
  const name = one(K.NAME_FOR[A1[0]] || K.NAMES, seed + 'nm'), me = a.name;
  const N = dong ? a.near.map(([, o]) => o.name) : shuffle(a.children.map(c => c.name), seed + 'names');
  const [x, y, z] = [N[0] || me, N[1] || N[0] || me, N[2] || N[0] || me];
  const title = one([`${n} ${name}, ${m[0]} | ${BRAND}`, `${n} ${name} - ${m[0]}·${sub[0]}`, `${m[0]} | ${n} ${name}`, `${n} ${name}: ${sub[0]}`, `${n} ${name}, ${sub[0]} | ${BRAND}`], seed + 't');
  const desc = fit([`${n} ${name} 상담. ${first(m[1])}`, `${first(m[1])} ${n} ${name} 안내.`, `${n} ${name} 안내: ${m[0]}, ${sub[0]}.`, `${n} ${name}. ${first(sub[1])}`], seed + 'd', 80);
  const lead = one([
    `${n}에서 ${J(name, '을', '를')} 알아보신다면 ‘${m[0]}’부터 읽어 보세요.`,
    `${me} 현장에 앞서 살필 ‘${m[0]}’, 그리고 ‘${sub[0]}’ 이야기입니다.`,
    `${me} 공간 사진을 보내 주세요. ${name} 방법을 함께 찾고, 먼저 ‘${m[0]}’ 내용을 전합니다.`,
    `‘${sub[0]}’ 준비가 되면 ${n} ${name} 상담이 빨라집니다.`,
    `${x === y ? '' : `${x}, ${y}까지 포함해 `}${me} ${name} 문의를 받습니다. 주제는 ‘${m[0]}’입니다.`,
    `${me} 마당이나 가게 앞을 덮을 생각이라면 ‘${sub[0]}’도 놓치지 마세요.`,
    `${J(name, '과', '와')} 관련해 ${me} 분들께 드리는 글, ‘${m[0]}’입니다.`
  ], seed + 's');
  let local;
  if (dong) {
    const [p0, p1, p2] = a.near.map(([d, o]) => `${o.name}(${kmT(d)})`);
    const par = a.parent.label, cnt = a.parent.children.length;
    local = p1 ? one([
      `${J(me, '은', '는')} ${par}의 읍·면·동 ${cnt}곳 가운데 하나입니다. 중심에서 ${[p0, p1, p2].filter(Boolean).join(', ')} 순으로 가깝습니다.`,
      `${[p0, p1].filter(Boolean).join('과 ')} 사이를 오가며 ${me} 일정을 잡습니다. ${par} 전체는 ${cnt}곳입니다.`.replace(/\)과 /, '), '),
      `직선거리로 ${p0}, ${p1 || ''}${p2 ? `, ${p2}` : ''} 쪽이 ${me} 이웃입니다. 모두 ${cnt}곳인 ${par} 안내에서 다른 동네도 볼 수 있습니다.`.replace(', ,', ','),
      `${par} ${me} 근처 현장이 있으면 날짜를 이어 봅니다. 제일 가까운 이웃은 ${p0}${p1 ? `, 다음은 ${p1}` : ''}입니다.`,
    ], seed + 'l1') : `${J(me, '은', '는')} ${par}의 읍·면·동 ${cnt}곳 가운데 하나입니다. ${p0 ? `가장 가까운 이웃은 ${p0}입니다.` : '들어가는 길을 먼저 확인하고 날짜를 정합니다.'}`;
    const r = a.rural ? [`${me} 마당이나 창고라면 땅바닥과 들어오는 길을 함께 찍어 주세요.`, `${me} 주택은 벽 재료와 배수로 자리를 알려 주시면 좋습니다.`, `집 둘레가 넓은 ${me} 현장은 덮을 곳을 그림에 표시해 주세요.`]
      : [`${me} 골목은 자재 차를 잠시 세울 곳부터 여쭙니다.`, `${me} 빌라와 상가는 바깥벽을 쓰도록 동의받았는지 확인합니다.`, `건물이 붙은 ${me}에서는 물이 떨어질 방향을 먼저 봅니다.`];
    local += ' ' + one(r, seed + 'l2');
  } else {
    const c = N.slice(0, 10).join(', ');
    local = one([`${n} 안내는 ${c} 등 ${a.children.length}곳으로 나누어 두었습니다.`, `${c}. 이 밖에도 ${n}에는 모두 ${a.children.length}개 지역 안내가 있습니다.`, `${a.children.length}곳 가운데 ${c} 이름을 눌러 ${n} 동네별 글을 볼 수 있습니다.`], seed + 'l1');
  }
  const lf = one([
    [`${me}도 방문하나요?`, `네. ${n} 주소와 덮을 공간 사진을 주시면 이동 날짜를 봅니다.`],
    [`${me}에서 가까운 ${x}도 같이 상담되나요?`, `${x} 현장 사진을 따로 보내 주세요. ${J(me, '과', '와')} 이어 갈 수 있는지 확인합니다.`],
    [`${me} 방문 날짜는 어떻게 정하나요?`, `${x === y ? x : `${x}, ${y}`} 쪽 일정과 ${me} 날씨를 같이 보고 정합니다.`],
    [`${me} 가게와 주택 모두 되나요?`, `됩니다. ${me} 건물 종류와 벽 사진을 먼저 받아 봅니다.`],
    [`${me} 현장 길이 좁은데 괜찮을까요?`, `${me} 큰길에서 집 앞까지 찍은 영상이 있으면 자재가 들어갈지 볼 수 있습니다.`]
  ], seed + 'lf');
  const faqs = [C1, D1, lf];
  const heroSlug = /어닝/.test(name) ? 'awning' : /캐노피|출입문/.test(name) ? 'canopy' : /주차장|카포트/.test(name) ? 'carport' : /차양/.test(name) ? 'shade' : /교체|보수/.test(name) ? 'repair' : 'lexan-roof';
  const heroType = TYPES.find(t => t.slug === heroSlug);
  const cr = [['홈', '/'], ['시공 지역', '/area/']]; const chain = []; for (let v = a; v; v = v.parent) chain.unshift(v);
  chain.forEach(c => cr.push([c.level === 'sido' ? c.full : c.name, c.path]));
  const body = `[${BRAND} 견적]\n지역: ${full} \n시공: \n크기(가로x세로): \n(현장 사진 첨부)`;
  const blk = (t, b) => `<div class="blk"><h2>${esc(t)}</h2><p>${b}</p></div>`;
  const topics = [m, sub].map(([t, b]) => blk(t, esc(b)));
  const localBlk = blk(one([`${me} 위치와 일정`, `${me} 방문 참고`, `${n} 둘러보기`, `${x}와 ${me}`.replace(`${x}와`, J(x, '과', '와'))], seed + 'lt'), `${esc(local)} <a href="/service/${heroType.slug}/">${esc(heroType.name)} 시공 방법 →</a>`);
  const blocks = hash(seed + 'o') % 2 ? [...topics, localBlk] : [localBlk, ...topics];
  const links = [];
  if (a.children && a.children.length) links.push([`${sido ? a.full : n} ${a.children.length}곳`, a.children.map(c => [c.path, c.level === 'dong' ? c.name : c.label])]);
  if (dong && a.near.length) links.push([`${me} 가까운 동네`, a.near.map(([, o]) => [o.path, o.label])]);
  if (a.parent) { const sib = a.parent.children, at = sib.indexOf(a); links.push([`${a.parent.level === 'sido' ? a.parent.full : a.parent.label} 다른 지역`, Array.from({ length: Math.min(8, sib.length - 1) }, (_, k) => sib[(at + k + 1) % sib.length]).map(c => [c.path, c.level === 'dong' ? c.name : c.label]).concat([[a.parent.path, `${a.parent.label} 전체 →`]])]); }
  else links.push(['다른 시·도', SIDO.filter(v => v !== a).map(v => [v.path, v.full])]);
  const place = dong ? { '@type': 'Place', name: full, geo: { '@type': 'GeoCoordinates', latitude: a.lat, longitude: a.lng } } : { '@type': sido ? 'AdministrativeArea' : 'City', name: full };
  let h = head({ path: a.path, title, desc, geo: dong ? { name: full, lat: a.lat, lng: a.lng } : null, ld: [BIZ([place]), CRUMB(cr), FAQLD(faqs), { '@context': 'https://schema.org', '@type': 'Service', name: `${n} ${name}`, serviceType: '렉산 지붕·어닝 시공', description: desc, url: SITE + a.path, provider: { '@id': BIZ_ID }, areaServed: place }] });
  h += `<section class="sh"><div class="wrap shg"><div>${crumbHtml(cr)}<h1>${esc(n)}<br><em>${esc(name)}</em></h1><p class="sub">${esc(lead)}</p><div class="cta"><a class="btn btn-g ar" href="${esc(sms(body))}">현장 사진 보내기</a><a class="btn btn-o" href="tel:${PHONE}">${PHONE_D}</a></div></div><div class="shv">${typeVisual(heroType, heroType.name, true)}</div></div></section>
<section style="padding-top:64px"><div class="wrap">${blocks.join('')}</div></section>
<section class="st0"><div class="wrap"><h2 class="h">${esc(me)} 질문과 답</h2>${faqHtml(faqs)}</div></section>
<nav class="st0" aria-label="다른 지역" style="padding:0 0 90px"><div class="wrap">${links.map(([t, l]) => `<h2 style="font-size:22px;margin-top:44px">${esc(t)}</h2><div class="ll">${l.map(([p, v]) => `<a href="${p}">${esc(v)}</a>`).join('')}</div>`).join('')}</div></nav>` + foot(body);
  write(a.path, h);
}
function areaIndex() {
  const p = '/area/', cr = [['홈', '/'], ['시공 지역', p]];
  let h = head({ path: p, title: `렉산·어닝 시공 지역 — 전국 시·군·구, 읍·면·동 | ${BRAND}`, desc: `전국 ${SIDO.length}개 시·도, ${DONGS.length.toLocaleString()}개 읍·면·동까지. ${BRAND} 렉산 지붕·어닝 출장 지역을 확인하세요.`, ld: [CRUMB(cr)] });
  h += `<section class="sh"><div class="wrap">${crumbHtml(cr)}<h1>전국 어디든<br><em>출장 시공</em>합니다</h1><p class="sub">시·도와 시·군·구를 고르면 읍·면·동별 안내를 볼 수 있습니다.</p></div></section>
<section style="padding-top:72px"><div class="wrap">${SIDO.map(s => `<div class="blk"><h2><a href="${s.path}">${s.full}</a></h2>${s.children.some(c => c.children && c.children.length && c.children[0].level === 'gu') ? s.children.map(c => `<div class="ll" style="margin-top:12px"><a class="on" href="${c.path}">${c.name}</a>${(c.children[0] && c.children[0].level === 'gu' ? c.children : []).map(g => `<a href="${g.path}">${g.name}</a>`).join('')}</div>`).join('') : `<div class="ll">${s.children.map(c => `<a href="${c.path}">${c.name}</a>`).join('')}</div>`}</div>`).join('')}</div></section>` + foot();
  write(p, h);
}
function notFound() {
  const h = head({ path: '/404', title: `페이지를 찾을 수 없습니다 | ${BRAND}`, desc: '요청하신 페이지를 찾을 수 없습니다. 주소를 확인해 주세요.', noindex: true }) +
    `<section class="sh"><div class="wrap"><h1>페이지를 <em>찾을 수 없습니다</em></h1><p class="sub">주소가 바뀌었거나 삭제된 페이지입니다.</p><div class="cta"><a class="btn btn-g ar" href="/">홈으로</a><a class="btn btn-o" href="/area/">시공 지역</a></div></div></section>` + foot();
  fs.writeFileSync(path.join(OUT, '404.html'), h);
}

// ---------- RUN
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
CSSV = hash(css).toString(36);
fs.writeFileSync(path.join(OUT, 'style.css'), css);
if (fs.existsSync(IMG)) fs.cpSync(IMG, path.join(OUT, 'img'), { recursive: true });
for (const f of fs.readdirSync(path.join(__dirname, 'static'))) fs.copyFileSync(path.join(__dirname, 'static', f), path.join(OUT, f));

main(); typeIndex(); TYPES.forEach(typePage); guideIndex(); GUIDES.forEach(guidePage); areaIndex(); AREAS.forEach((a, i) => areaPage(a, i)); notFound();

const idx = pages.filter(p => !p.noindex);
const pri = p => p === '/' ? '1.0' : /^\/(service|guide|area)\/$/.test(p) ? '0.9' : /^\/(service|guide)\//.test(p) ? '0.8' : p.split('/').length <= 4 ? '0.8' : p.split('/').length <= 5 ? '0.7' : '0.6';
const urlset = list => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map(p => `  <url><loc>${SITE}${p.path}</loc><lastmod>${TODAY}</lastmod><priority>${pri(p.path)}</priority></url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), urlset(idx));
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nUser-agent: Yeti\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
const rssItems = idx.filter(p => /^\/(guide|service)\/.+/.test(p.path));
fs.writeFileSync(path.join(OUT, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${BRAND}</title><link>${SITE}/</link><description>렉산 지붕·어닝·캐노피 시공 전문</description><language>ko</language><lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n${rssItems.map(p => `<item><title>${esc(p.title)}</title><link>${SITE}${p.path}</link><guid>${SITE}${p.path}</guid><description>${esc(p.desc)}</description><pubDate>${new Date('2026-12-02T09:00:00+09:00').toUTCString()}</pubDate></item>`).join('\n')}\n</channel></rss>\n`);
fs.writeFileSync(path.join(OUT, 'llms.txt'), `# ${BRAND}\n\n> 렉산(폴리카보네이트) 지붕, 접이식 어닝, 캐노피, 주차장 지붕, 고정식 차양 시공 전문 업체. 렉산 판 교체와 지붕 누수 보수도 합니다.\n\n- 대표번호: ${PHONE_D} (전화·문자)\n- 상담: ${D.HOURS}\n- 시공 지역: 전국 (시·도, 시·군·구, 읍·면·동 단위 안내)\n- 견적: 설치할 공간 사진, 대략적인 크기, 주소를 문자로 보내면 1차 견적 안내\n\n## 시공 품목\n${TYPES.map(t => `- [${t.name}](${SITE}/service/${t.slug}/): ${t.lead}`).join('\n')}\n\n## 가이드\n${GUIDES.map(g => `- [${g.title}](${SITE}/guide/${g.slug}/): ${g.desc}`).join('\n')}\n\n## 자주 묻는 질문\n${[...K.c, ...K.d].map(([q, a]) => `- ${q} ${a}`).join('\n')}\n\n## 시공 지역\n${SIDO.map(s => `- [${s.full}](${SITE}${s.path})`).join('\n')}\n`);
console.log('built', pages.length, 'pages; areas', AREAS.length, '; dongs', DONGS.length, '; unique titles', titles.size, '; unique descs', descs.size);
