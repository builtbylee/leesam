// Builds talentbylee.com into one static index.html: node tools/site/build.mjs index.html
// Design (Dec 2026, "mockup 2A"): words on the left, one picture on the right; each section is one
// screen and its roles / charts / projects move sideways. Career runs newest first.
// Content lives in content.mjs. Blues are Athena's chart blues (#2552d9, #4a74f2 → #2552d9, #b5c5f6).
import fs from 'fs';
import { companies, projects, photos } from './content.mjs';
const OUT = process.argv[2] || 'index.html';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---- career, newest first, with numeric spans for the chart (Cloudflare's three roles share one row)
const SPAN = { cloudflare: [[2026.05, 2026.55], [2022, 2026.05], [2018.5, 2022]], okta: [[2018, 2018.5]], snap: [[2017, 2017.95]], salesforce: [[2015, 2016.4]], twitter: [[2013, 2015]], boa: [[2011, 2013]], ey: [[2010, 2011]], hp: [[2007.85, 2010]], scom: [[2006.5, 2007.85]] };
const cos = [...companies].reverse().map(c => ({ ...c, roles: [...c.roles].reverse(), span: SPAN[c.key] }));
const Y0 = 2006, Y1 = 2026.7, X = y => ((y - Y0) / (Y1 - Y0) * 100).toFixed(2);

// steps: every block on the left is one step, and names the scene the sheet shows
const steps = [];
cos.forEach((c, ci) => c.roles.forEach((r, ri) => steps.push({ sec: 0, scene: 'career', ci, ri, c, r })));
['hires', 'quality', 'wim', 'rep', 'award'].forEach(s => steps.push({ sec: 1, scene: s }));
projects.forEach((p, pi) => steps.push({ sec: 2, scene: 'proj', pi, p }));
steps.push({ sec: 3, scene: 'beyond' });

const logo = c => c.logo ? `<span class="lg"><img src="${c.logo}" alt="" onerror="this.hidden=true"></span>` : `<span class="lg tx" aria-hidden="true">${c.fb}</span>`;

// ---- left column
const careerStep = (s, k) => {
  const { c, r, ri } = s, first = ri === 0;
  return `<article class="step${first ? '' : ' cont'}" data-step="${k}">
    ${true ? `<header class="co">${logo(c)}<div><h3>${esc(c.name)}</h3><p class="m">${esc(c.years)}${c.roles.length > 1 ? ` · ${c.roles.length} roles` : ''}</p></div>${s.ci === 0 && ri === 0 ? '<span class="pill">Most recent</span>' : ''}</header>` : ''}
    <p class="m when">${esc(r.years)}</p>
    <h4>${esc(r.title)}</h4>
    ${r.meta ? `<p class="meta">${esc(r.meta)}</p>` : ''}
    <p class="sum">${esc(r.summary)}</p>
    ${r.bullets ? `<details><summary><span>What the role involved</span><i></i></summary><ul>${r.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul><p class="note"><b>${esc(r.noteTitle)}.</b> ${esc(r.note)}</p></details>` : ''}
  </article>`;
};
const RS = {
  hires: ['Volume', 'EMEA hires, 2018 to 2025', 'Every hire across Cloudflare EMEA in those years. I joined as the region’s only recruiter and went on to run the team. FY25 was the region’s record year: 599 hires, up 26% on FY24.'],
  quality: ['Quality', 'How the hires were made', 'Nine in ten offers accepted, and almost every hire made directly rather than through agencies. In FY25 the team was 11 recruiters, and I placed 34 specialist hires myself alongside leading it.'],
  wim: ['Representation', 'Women in management', 'Representation of women in management roles more than doubled, from 13% in 2018 to 29.2% in 2024.'],
  rep: ['Representation', 'How far each group moved', 'How: formal leadership targets (32% globally), expanded employee resource group partnerships, dedicated diversity-sourcing sprints, and a talent-advisor model that challenges non-inclusive interview panels.'],
  award: ['Recognition', 'Maple Leaf Award, 2021', 'The first member of the Recruiting team to receive Cloudflare’s internal recognition for outstanding contribution to the company.']
};
const resStep = (s, k) => { const [e, h, p] = RS[s.scene]; return `<article class="step" data-step="${k}"><p class="m when">${e}</p><h4>${h}</h4><p class="sum">${p}</p></article>`; };
const projStep = (s, k) => `<article class="step" data-step="${k}"><p class="m when"><b>${esc(s.p.org)}</b> · ${esc(s.p.type)}</p><h4>${esc(s.p.title)}</h4><p class="sum">${esc(s.p.text)}</p></article>`;
const beyondStep = k => `<article class="step tall" data-step="${k}"><h4>Travel and basketball</h4><p class="sum">Outside work, I make time for travel and usually have a trip planned.</p><p class="sum">A Milwaukee Bucks fan who has flown to Wisconsin to catch live games in person, and the proud owner of a Pomeranian called Max.</p></article>`;
const SEC = [
  ['01', 'Career', 'Twenty years, newest first.', 'Nine companies, from agency recruiter to Head of Recruiting for EMEA and executive search.'],
  ['02', 'Results', 'Delivery, in numbers.', 'EMEA recruiting at Cloudflare, 2018 to 2025.'],
  ['03', 'Built with AI', 'Tools I’ve built.', 'Internal tools at Cloudflare that remove manual recruiting work, and personal apps built to sharpen my agentic coding.'],
  ['04', 'Beyond work', 'Outside work.', '']
];
const IDS = ['career', 'results', 'built', 'beyond'];
const storyF = () => SEC.map((h, si) => { const mine = steps.map((st, k) => [st, k]).filter(([st]) => st.sec === si), n = mine.length;
  return `<section class="sec" id="${IDS[si]}" data-sec="${si}" data-n="${n}" style="--n:${n}"><div class="pin">
  <div class="lp">
    <header class="sh"><p class="eb">${h[0]} · ${h[1]}</p><h2>${h[2]}</h2>${h[3] ? `<p>${h[3]}</p>` : ''}</header>
    <div class="vp"><div class="track">${mine.map(([st, k]) => st.scene === 'career' ? careerStep(st, k) : st.sec === 1 ? resStep(st, k) : st.sec === 2 ? projStep(st, k) : beyondStep(k)).join('')}</div></div>
    ${n > 1 ? `<div class="ctl"><button type="button" class="arw" data-dir="-1" aria-label="Previous"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3 5 8l5 5"/></svg></button><button type="button" class="arw" data-dir="1" aria-label="Next"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 3 5 5-5 5"/></svg></button>
      <span class="ctr"><b>1</b> of ${n}</span><span class="dots">${mine.map((_, j) => `<button type="button" data-i="${j}" aria-label="${j + 1} of ${n}"></button>`).join('')}</span>
      <span class="hint">← → or swipe</span></div>` : ''}
  </div>
  <div class="stage"><div class="sheet">${SC[si]}</div></div>
</div></section>`; }).join('');

// ---- right column: one sheet, one scene at a time
const ticks = [2006, 2010, 2013, 2016, 2019, 2022, 2026];
const gantt = `<div class="gantt" style="--rows:${cos.length}">
  <div class="gx">${ticks.map(t => `<span style="left:${X(t)}%">${t}</span>`).join('')}</div>
  <i class="gsel"></i>
  ${cos.map((c, ci) => `<div class="grow" data-ci="${ci}" style="--k:${ci}">${logo(c)}<b>${esc(c.name)}</b><span class="gtrack">${c.span.map((sp, ri) => `<i class="gbar" data-ri="${ri}" style="left:${X(sp[0])}%;width:${(X(sp[1]) - X(sp[0])).toFixed(2)}%"></i>`).join('')}</span></div>`).join('')}
</div>`;
const projScene = (p, pi) => {
  const img = (im, k) => `<img${k === 0 ? ' class="on"' : ''} src="assets/apps/${im[0]}" alt="${esc(im[1])}">`;
  if (p.kind === 'web') return `<div class="dev web" data-pi="${pi}"><div class="bw"><div class="bb"><i></i><i></i><i></i><span>${p.url}</span></div><div class="bs" data-cyc>${p.imgs.map(img).join('')}</div></div></div>`;
  if (p.kind === 'phone') return `<div class="dev phone" data-pi="${pi}">${p.imgs.map((im, k) => `<div class="ph" style="--k:${k}"><div class="ps"><img src="assets/apps/${im[0]}" alt="${esc(im[1])}"></div></div>`).join('')}</div>`;
  return `<div class="dev photo" data-pi="${pi}"><div class="pp" data-cyc>${p.imgs.map(img).join('')}</div></div>`;
};
const WIM = [[2018, 13.0], [2019, 13.0], [2020, 15.0], [2021, 16.0], [2022, 16.0], [2023, 23.5], [2024, 29.2]];
const lx = i => 40 + i * (680 - 40) / 6, ly = v => 300 - v / 35 * 260;
const wimSvg = `<svg class="lc" viewBox="0 0 720 330" aria-label="Women in management: 13% in 2018 to 29.2% in 2024">
  ${[0, 10, 20, 30].map(v => `<line x1="40" x2="680" y1="${ly(v)}" y2="${ly(v)}"/><text x="0" y="${ly(v) + 4}">${v}%</text>`).join('')}
  <path class="ar" d="M${lx(0)},300 ${WIM.map((d, i) => `L${lx(i)},${ly(d[1]).toFixed(1)}`).join(' ')} L${lx(6)},300Z"/>
  <path class="cv" pathLength="1" d="M${WIM.map((d, i) => `${lx(i)},${ly(d[1]).toFixed(1)}`).join(' L')}"/>
  ${WIM.map((d, i) => `<circle class="pt${i === 6 ? ' last' : ''}" style="--k:${i}" cx="${lx(i)}" cy="${ly(d[1]).toFixed(1)}" r="${i === 6 ? 7 : 5}"/><text class="vl" style="--k:${i}" x="${lx(i)}" y="${(ly(d[1]) - 16).toFixed(1)}">${d[1].toFixed(1)}</text><text class="xl" x="${lx(i)}" y="324">${d[0]}</text>`).join('')}
</svg>`;
const REP = [['All EMEA roles', 22.0, 32.1], ['IC level', 24.0, 32.0], ['Management, to 2024', 13.0, 29.2], ['Tech & R&D management', 0, 26.5, 29.4]];
const repHtml = `<div class="rep">${REP.map((r, k) => `<div class="rr" style="--ra:${r[1] * 2.5};--rb:${r[2] * 2.5};--k:${k}${r[3] != null ? `;--rm:${r[3] * 2.5}` : ''}"><b>${esc(r[0])}</b><span class="rt"><i class="rl"></i><i class="rd f"></i>${r[3] != null ? '<i class="rd mid"></i>' : ''}<i class="rd t"></i></span><span class="rv"><small>${r[1] ? r[1].toFixed(1) : 'near 0'} →</small> ${r[2].toFixed(1)}%</span></div>`).join('')}
  <div class="rax"><span></span><div>${[0, 10, 20, 30, 40].map(t => `<span style="left:${t * 2.5}%">${t}%</span>`).join('')}</div><span></span></div>
  <p class="foot">Open marker: Tech &amp; R&amp;D management peaked at 29.4% in March 2025 and stood at 26.5% by mid-2025.</p></div>`;

const SC = [`
  <div class="scene first" data-scene="career">
    <div class="sh-top"><div><p class="lab" data-c-lab>Cloudflare · Executive Recruiting</p><p class="hero-n yr" data-c-hero>2026</p><p class="sub" data-c-sub></p></div><div class="stats" data-c-stats></div></div>
    ${gantt}
  </div>
`, `
  <div class="scene first" data-scene="hires">
    <div class="sh-top"><div><p class="lab">Hires across Cloudflare EMEA, 2018 to 2025</p><p class="hero-n" data-count="3329">3,329</p><p class="sub">hires, with a record 599 in FY25</p></div>
      <div class="stats"><div><span>FY25 on FY24</span><b>+26%</b><small>599 vs 477</small></div><div><span>Recruiters, FY25</span><b>11</b><small>on the EMEA team</small></div></div></div>
    <div class="bars">${[['FY 23', 318], ['FY 24', 477], ['FY 25', 599]].map((b, k) => `<div class="bc${k === 2 ? ' pk' : ''}" style="--h:${(b[1] / 599 * 100).toFixed(1)};--k:${k}"><b>${b[1]}</b><i></i><span>${b[0]}</span></div>`).join('')}</div>
  </div>
  <div class="scene" data-scene="quality">
    <div class="sh-top"><div><p class="lab">Offers accepted, all EMEA hires, 2018 to 2025</p><p class="hero-n"><span data-count="89">89</span><small>%</small></p><p class="sub">of offers accepted</p></div></div>
    <div class="qb"><div class="split"><p class="lab">How the 3,329 hires were made</p><div class="sb"><i class="d" style="--w:97.7"><span>Direct · 3,253</span></i><i class="a" style="--w:2.3"></i></div><p class="sbk"><b>2.3%</b> through agencies: 76 of 3,329</p></div>
    <div class="tiles4"><div><span>FY 2025 · Team</span><b>11</b><small>recruiters delivering the record year</small></div><div><span>FY 2025 · Personal</span><b>34</b><small>specialist hires I placed myself</small></div><div><span>2018 to 2025</span><b>11</b><small>EMEA markets, up from London alone</small></div></div></div>
  </div>
  <div class="scene" data-scene="wim">
    <div class="sh-top"><div><p class="lab">Women in management roles, EMEA</p><p class="hero-n"><span data-count="29.2" data-dec="1">29.2</span><small>%</small></p><p class="sub">in 2024, up from 13% in 2018</p></div><div class="stats"><div><span>Since 2018</span><b>+125%</b><small>more than doubled</small></div></div></div>
    ${wimSvg}
  </div>
  <div class="scene" data-scene="rep">
    <div class="sh-top"><div><p class="lab">Women across all EMEA roles</p><p class="hero-n"><span data-count="32.1" data-dec="1">32.1</span><small>%</small></p><p class="sub">in 2025, up from 22.0% in 2018</p></div></div>
    ${repHtml}
  </div>
  <div class="scene" data-scene="award">
    <div class="aw"><div class="awm"><img src="assets/awards/maple-leaf.png" alt=""></div><p class="lab">Cloudflare · 2021</p><p class="awt">Maple Leaf Award</p><p class="pill dk">First in Recruiting</p></div>
  </div>
`, `
  <div class="scene first" data-scene="proj">
    <div class="sh-top"><div><p class="lab" data-p-lab></p><p class="hero-t" data-p-title></p></div><div class="pc"><b data-p-n>1</b><span>of ${projects.length}</span></div></div>
    <div class="devs">${projects.map(projScene).join('')}</div>
  </div>
`, `
  <div class="scene first" data-scene="beyond">
    <div class="mos">${photos.map((ph, i) => `<figure style="--k:${i}" class="${i === 0 ? 'f' : ''}"><img src="assets/outside-work/${ph[1]}" alt="${esc(ph[3])}"><figcaption>${esc(ph[2])}</figcaption></figure>`).join('')}</div>
  </div>`];

const DATA = { cos: cos.map(c => ({ name: c.name, years: c.years, roles: c.roles.map(r => ({ title: r.title, years: r.years, proofs: r.proofs || [] })) })), steps: steps.map(s => ({ sec: s.sec, scene: s.scene, ci: s.ci, ri: s.ri, pi: s.pi })), projects: projects.map(p => ({ title: p.title, org: p.org, type: p.type })) };

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lee Sam — Recruiting leader, formerly Head of Recruiting EMEA at Cloudflare</title>
<meta name="description" content="Lee Sam — Talent acquisition and recruiting leadership, most recently at Cloudflare. Twenty years building teams at category-defining tech companies.">
<link rel="canonical" href="https://talentbylee.com">
<meta property="og:title" content="Lee Sam — Recruiting leader, formerly Head of Recruiting EMEA at Cloudflare">
<meta property="og:description" content="Talent acquisition and recruiting leadership, most recently at Cloudflare. Twenty years building teams across EMEA.">
<meta property="og:type" content="website"><meta property="og:url" content="https://talentbylee.com">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#eceef2">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2314161b'/%3E%3Ctext x='16' y='21.5' font-family='Inter,sans-serif' font-size='14' font-weight='700' fill='%23fff' text-anchor='middle'%3ELS%3C/text%3E%3C/svg%3E">
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{--ground:#eceef2;--sheet:#fff;--soft:#f3f4f7;--ink:#14161b;--ink2:#474c57;--ink3:#6b717d;--ink4:#a6abb5;--line:#e3e6eb;--line2:#d3d8e0;
 --b:#2552d9;--b2:#4a74f2;--bi:#2552d9;--bs:#e9eefc;--bl:#b5c5f6;--bg:linear-gradient(#4a74f2,#2552d9);--bgx:linear-gradient(90deg,#4a74f2,#2552d9);--ok:#0c9a6b;--e:cubic-bezier(.2,.8,.2,1);
 --f:'Geist','Inter',system-ui,sans-serif;--m:'Geist Mono',ui-monospace,monospace;--sh:0 1px 2px rgba(20,22,27,.04),0 24px 60px -40px rgba(20,22,27,.28)}
*{box-sizing:border-box}html{background:var(--ground);scroll-behavior:smooth}body{margin:0;font:400 16px/1.55 var(--f);color:var(--ink);-webkit-font-smoothing:antialiased}
h1,h2,h3,h4,p,ul,figure{margin:0}img{display:block;max-width:100%}button{font:inherit;color:inherit}
.m{font:500 12px/1.3 var(--m);letter-spacing:.02em;color:var(--ink3)}
:focus-visible{outline:2px solid var(--b);outline-offset:3px}

/* top bar: the brand, a step tracker, one black pill */
.top{position:sticky;top:0;z-index:20;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:72px;padding:0 32px;background:rgba(236,238,242,.86);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.brand{display:flex;align-items:center;gap:11px;text-decoration:none;color:var(--ink);font-weight:600;line-height:1.15}.brand small{display:block;font-weight:400;font-size:12px;color:var(--ink3)}
.mk{display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:var(--ink);color:#fff;font-size:14px;font-weight:700}
.trk{display:flex;align-items:center;gap:0}
.trk a{display:flex;align-items:center;gap:9px;padding:6px 4px;text-decoration:none;color:var(--ink3);font-size:14px;font-weight:500;transition:color .3s var(--e)}
.trk a u{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;border:1.5px solid var(--ink4);text-decoration:none;font:600 11px/1 var(--m);color:var(--ink3);background:var(--ground);transition:all .35s var(--e)}
.trk a.on{color:var(--ink)}.trk a.on u{border-color:var(--ink);background:var(--ink);color:#fff;box-shadow:0 0 0 4px rgba(20,22,27,.08)}
.trk a.done u{border-color:var(--ink);background:var(--ink);color:#fff}
.trk a.done u span{display:none}.trk a.done u::after{content:"";width:8px;height:4px;border:solid #fff;border-width:0 0 2px 2px;transform:rotate(-45deg) translate(1px,-1px)}
.trk i{display:block;width:46px;height:2px;margin:0 10px;background:var(--line2);border-radius:2px;overflow:hidden}.trk i b{display:block;height:100%;width:0;background:var(--ink);transition:width .5s var(--e)}
.cta{justify-self:end;display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:999px;background:var(--ink);color:#fff;text-decoration:none;font-size:14.5px;font-weight:600;transition:background .2s var(--e)}.cta:hover{background:#000}

/* opening: words left, one sheet right */
.open{display:grid;grid-template-columns:minmax(380px,440px) 1fr;gap:32px;min-height:calc(100vh - 72px);padding:24px 32px 32px}
.ol{display:flex;flex-direction:column;justify-content:center;padding:0 8px 24px}
.eb{font:500 12px/1 var(--m);letter-spacing:.14em;text-transform:uppercase;color:var(--bi)}
h1{margin-top:18px;font-weight:600;font-size:clamp(64px,7vw,108px);line-height:.92;letter-spacing:-.06em}
.lede{margin-top:22px;font-weight:500;font-size:24px;line-height:1.3;letter-spacing:-.02em}
.th{margin-top:18px;color:var(--ink2);font-size:16.5px}.th+.th{margin-top:10px}
.go{display:flex;align-items:center;gap:14px;margin-top:30px}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:0 22px;border-radius:999px;background:var(--ink);color:#fff;text-decoration:none;font-weight:600;font-size:15px}
.btn svg{transition:transform .3s var(--e)}.btn:hover svg{transform:translateY(3px)}
.go small{font:500 12px var(--m);color:var(--ink3)}
.glance{position:relative;display:grid;grid-template-columns:minmax(260px,.8fr) 1.2fr;gap:36px;padding:28px;border-radius:32px;background:var(--sheet);box-shadow:var(--sh);overflow:hidden}
.por{position:relative;border-radius:22px;overflow:hidden;background:var(--soft)}.por img{width:100%;height:100%;object-fit:cover;animation:settle 1.6s var(--e) both}
@keyframes settle{from{transform:scale(1.08);filter:saturate(.6)}}
.por::after{content:"";position:absolute;inset:0;background:var(--sheet);transform-origin:top;animation:wipe 1.1s var(--e) .15s both}@keyframes wipe{to{transform:scaleY(0)}}
.gl{display:flex;flex-direction:column;padding:8px 8px 4px 0}
.lab{font-size:14px;color:var(--ink2)}
.hero-n{font-weight:700;font-size:clamp(84px,8.6vw,132px);line-height:.95;letter-spacing:-.065em;font-variant-numeric:tabular-nums}
.hero-n.yr{font-size:clamp(64px,6.4vw,100px)}.hero-n small{font-size:.42em;font-weight:600;letter-spacing:-.03em;color:var(--ink3);margin-left:4px}
.sub{margin-top:10px;font-size:15.5px;line-height:1.4;color:var(--ink)}
.gstats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:26px}
.gstats div,.stats div,.tiles4 div{padding:14px 16px;border-radius:16px;background:var(--soft)}
.gstats span,.stats span,.tiles4 span{display:block;font:500 11.5px/1.2 var(--m);letter-spacing:.06em;text-transform:uppercase;color:var(--ink3)}
.gstats b,.stats b,.tiles4 b{display:block;margin-top:8px;font-weight:700;font-size:30px;line-height:1;letter-spacing:-.045em;font-variant-numeric:tabular-nums}
.gstats b.txt{font-size:24px;margin-top:12px}.gstats small,.stats small,.tiles4 small{display:block;margin-top:5px;font-size:13px;line-height:1.35;color:var(--ink3)}
.recent{margin-top:28px}.recent ol{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:2px}
.recent li{display:grid;grid-template-columns:112px 1fr auto;align-items:baseline;gap:12px;padding:11px 14px;border-radius:12px;animation:up .7s var(--e) both;animation-delay:calc(.6s + var(--k) * .1s)}
.recent li:first-child{background:var(--bs)}.recent li:first-child .m{color:var(--bi)}.recent li b{font-weight:600;font-size:15px;letter-spacing:-.01em}.recent li em{font-style:normal;font-size:13px;color:var(--ink3)}
.strip{margin-top:auto;padding-top:24px}
.strip .st{position:relative;height:46px;margin-top:12px}
.strip .st i{position:absolute;top:18px;height:10px;border-radius:5px;background:var(--bl);transform-origin:left;animation:grow .7s var(--e) both;animation-delay:calc(.5s + var(--k) * .11s)}
.strip .st i.cf{background:var(--bgx)}
.strip .st em{position:absolute;top:-4px;transform:translateX(-50%);font:500 10.5px/1 var(--m);color:var(--ink3);white-space:nowrap;animation:fade .5s var(--e) both;animation-delay:calc(.7s + var(--k) * .11s)}
.strip .st em.cf{color:var(--bi)}
.strip .ax{display:flex;justify-content:space-between;font:500 11px var(--m);color:var(--ink4)}
.strip .now{position:absolute;top:13px;width:20px;height:20px;margin-left:-10px;border-radius:50%;border:2px solid var(--b);background:#fff;animation:fade .4s var(--e) 1.6s both}
.strip .now::after{content:"";position:absolute;inset:-2px;border-radius:50%;border:2px solid var(--b);animation:ping 2.4s var(--e) 2s infinite}
@keyframes ping{from{transform:scale(1);opacity:.7}to{transform:scale(2.6);opacity:0}}
@keyframes grow{from{transform:scaleX(0)}}@keyframes fade{from{opacity:0;transform:translate(-50%,6px)}}
.ol>*{animation:up .9s var(--e) both}.ol>*:nth-child(2){animation-delay:.08s}.ol>*:nth-child(3){animation-delay:.16s}.ol>*:nth-child(4){animation-delay:.22s}.ol>*:nth-child(5){animation-delay:.28s}.ol>*:nth-child(6){animation-delay:.34s}.ol>*:nth-child(7){animation-delay:.4s}
@keyframes up{from{opacity:0;transform:translateY(16px)}}

/* the story: steps on the left, one sticky sheet on the right */
.sec{position:relative;padding:0 32px}
.pin{display:grid;grid-template-columns:minmax(380px,440px) minmax(0,1fr);gap:32px;height:calc(100vh - 72px);padding:12px 0 24px}
.lp{display:flex;flex-direction:column;min-height:0;padding:0 8px}
.sh{padding:28px 0 6px}
.vp{position:relative;flex:1;min-height:0;margin-top:18px;overflow:hidden}
.track{display:flex;gap:32px;height:100%;transition:transform .65s var(--e)}
.ctl{display:flex;align-items:center;gap:10px;padding-top:14px;border-top:1px solid var(--line2)}
.arw{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;border:0;background:var(--ink);color:#fff;cursor:pointer;transition:background .2s var(--e),opacity .2s var(--e),transform .2s var(--e)}
.arw:hover{background:var(--b)}.arw:active{transform:scale(.94)}.arw:disabled{opacity:.18;cursor:default;background:var(--ink)}
.ctr{white-space:nowrap;margin-left:6px;font:500 13px var(--m);color:var(--ink3)}.ctr b{font:700 17px var(--f);color:var(--ink)}
.dots{display:flex;gap:2px;margin-left:4px}.dots button{width:12px;height:44px;border:0;padding:0;background:none;cursor:pointer;position:relative}
.dots button::after{content:"";position:absolute;left:3px;top:19px;width:6px;height:6px;border-radius:3px;background:var(--line2);transition:all .35s var(--e)}
.dots button.on::after{left:0;width:12px;background:var(--ink)}
.hint{white-space:nowrap;margin-left:auto;font:500 11.5px var(--m);color:var(--ink4)}
@media (min-width:1080px) and (min-height:640px){html{scroll-snap-type:y mandatory;scroll-padding-top:72px}.open,.sec,.final{scroll-snap-align:start}.sec{height:calc(100vh - 72px)}}
.sh h2{margin-top:14px;font-weight:600;font-size:44px;line-height:1.02;letter-spacing:-.05em}
.sh p:not(.eb){margin-top:14px;color:var(--ink2);font-size:16.5px}
.step{flex:0 0 100%;height:100%;overflow-y:auto;padding:4px 4px 16px 0;opacity:.25;transition:opacity .5s var(--e);scrollbar-width:thin}.step.on{opacity:1}
.co{display:flex;align-items:center;gap:14px;margin-bottom:20px}
.lg{display:grid;place-items:center;flex:0 0 46px;width:46px;height:46px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px var(--line),0 6px 14px -10px rgba(20,22,27,.4);overflow:hidden}
.lg img{width:100%;height:100%;object-fit:contain;padding:6px}
.lg.tx{font-weight:700;font-size:15px;letter-spacing:-.03em;color:var(--ink2)}.grow .lg.tx{font-size:11px}
.co h3{font-weight:600;font-size:28px;letter-spacing:-.04em;line-height:1.05}
.pill{display:inline-block;margin-left:auto;padding:6px 11px;border-radius:999px;background:var(--ink);color:#fff;font-size:12px;font-weight:500;white-space:nowrap}
.when{color:var(--bi)}.when b{font-weight:600}
.step h4{margin-top:6px;font-weight:600;font-size:22px;letter-spacing:-.03em;line-height:1.2}
.meta{margin-top:3px;font-size:14px;color:var(--ink3)}
.sum{margin-top:12px;color:var(--ink2);font-size:16px}.sum+.sum{margin-top:10px}
details{margin-top:14px}
summary{display:inline-flex;align-items:center;gap:10px;min-height:44px;font-weight:600;font-size:15px;cursor:pointer;list-style:none}summary::-webkit-details-marker{display:none}
summary i{position:relative;width:22px;height:22px;border-radius:50%;background:var(--ink);transition:background .2s var(--e)}
summary i::before,summary i::after{content:"";position:absolute;left:6px;top:10px;width:10px;height:2px;border-radius:2px;background:#fff}summary i::after{transform:rotate(90deg);transition:transform .35s var(--e)}
details[open] summary i::after{transform:none}summary:hover i{background:var(--b)}
details ul{display:grid;gap:8px;padding:4px 0 0;list-style:none}
details li{position:relative;padding-left:16px;font-size:14.5px;color:var(--ink2)}details li::before{content:"";position:absolute;left:0;top:.6em;width:6px;height:6px;border-radius:50%;background:var(--b)}
.note{margin-top:12px;padding:12px 14px;border-radius:12px;background:#fff;font-size:14.5px;color:var(--ink2)}.note b{color:var(--ink)}

.stage{min-height:0;height:100%}
.sheet{position:relative;height:100%;border-radius:32px;background:var(--sheet);box-shadow:var(--sh);overflow:hidden}
.scene{position:absolute;inset:0;padding:32px 36px;display:flex;flex-direction:column;opacity:0;visibility:hidden;transform:translateY(14px);transition:opacity .45s var(--e),transform .55s var(--e),visibility 0s .5s}
.scene.on{opacity:1;visibility:visible;transform:none;transition:opacity .5s var(--e) .08s,transform .6s var(--e) .08s,visibility 0s}
.sh-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:16px 24px}
.stats{display:flex;gap:10px}.stats div{min-width:150px}
.swap{animation:sw .45s var(--e)}@keyframes sw{from{opacity:0;transform:translateY(8px)}}

/* career chart: one row per company, newest at the top */
.gantt{position:relative;flex:1;display:grid;grid-template-rows:28px repeat(var(--rows),1fr);margin-top:22px;min-height:0}
.gx{position:relative;margin-left:210px;border-bottom:1px solid var(--line)}
.gx span{position:absolute;top:4px;transform:translateX(-50%);font:500 11px var(--m);color:var(--ink4)}
.grow{position:relative;display:grid;grid-template-columns:34px 166px 1fr;gap:10px;align-items:center;z-index:1}
.grow .lg{width:30px;height:30px;flex-basis:30px}.grow .lg img{padding:4px}
.grow b{font-size:14.5px;font-weight:500;color:var(--ink3);transition:color .3s var(--e)}
.gtrack{position:relative;height:100%}
.gtrack::before{content:"";position:absolute;left:0;right:0;top:50%;border-top:1px dashed var(--line)}
.gbar{position:absolute;top:50%;height:14px;margin-top:-7px;border-radius:7px;background:#d9dee6;transform-origin:left;transition:background .4s var(--e),height .4s var(--e),margin .4s var(--e)}
.scene.on .gbar{animation:grow .7s var(--e) both;animation-delay:calc(var(--k) * 55ms)}
.grow.on b{color:var(--ink);font-weight:600}
.grow.on .gbar{background:var(--bl)}
.grow.on .gbar.on{background:var(--bgx);height:20px;margin-top:-10px;border-radius:10px}
.gsel{position:absolute;left:-12px;right:-12px;top:0;height:0;border-radius:14px;background:var(--soft);transition:transform .5s var(--e),height .5s var(--e);z-index:0}

/* results */
.bars{flex:1;display:flex;align-items:flex-end;gap:22px;padding:26px 6% 0;min-height:0}
.bc{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}
.bc i{display:block;width:100%;height:calc(var(--h) * .78%);border-radius:14px 14px 4px 4px;background:var(--bl);transform-origin:bottom}
.bc.pk i{background:var(--bg)}.bc b{font-weight:700;font-size:26px;letter-spacing:-.04em;margin-bottom:10px}.bc span{margin-top:10px;font:500 12px var(--m);color:var(--ink3)}
.scene.on .bc i{animation:rise .9s var(--e) both;animation-delay:calc(.15s + var(--k) * .12s)}@keyframes rise{from{transform:scaleY(0)}}
.scene.on .bc b{animation:up .6s var(--e) both;animation-delay:calc(.5s + var(--k) * .12s)}
.split{margin-top:0}.sb{position:relative;display:flex;height:56px;margin-top:12px;border-radius:14px;overflow:hidden;gap:3px}
.sb i{display:flex;align-items:center;width:calc(var(--w) * 1%);height:100%}
.sb .d{background:var(--bgx);color:#fff;padding-left:18px;font-weight:600;font-size:14px;font-style:normal}.sb .a{background:#f2a600}
.scene.on .sb .d{animation:grow 1s var(--e) .1s both}
.sbk{margin-top:10px;font-size:14.5px;color:var(--ink2)}.sbk b{color:var(--ink)}
.qb{margin:auto 0}.sb{height:72px!important}.tiles4{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:28px}
.scene.on .tiles4 div{animation:up .6s var(--e) both}.scene.on .tiles4 div:nth-child(2){animation-delay:.08s}.scene.on .tiles4 div:nth-child(3){animation-delay:.16s}
.lc{flex:1;width:100%;min-height:0;margin-top:18px;overflow:visible}
.lc line{stroke:var(--line)}.lc text{font:500 11px var(--m);fill:var(--ink4)}.lc .xl{text-anchor:middle}
.lc .ar{fill:var(--b);opacity:.07}.lc .cv{fill:none;stroke:var(--b);stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:0}
.lc .pt{fill:#fff;stroke:var(--b);stroke-width:2.5}.lc .pt.last{fill:var(--b)}
.lc .vl{text-anchor:middle;font:600 13px var(--f);fill:var(--ink)}
.scene.on .lc .cv{animation:draw 1.4s var(--e) .15s both}@keyframes draw{from{stroke-dashoffset:1}}
.scene.on .lc .pt,.scene.on .lc .vl{animation:pop .4s var(--e) both;animation-delay:calc(.2s + var(--k) * .16s)}@keyframes pop{from{opacity:0}}
.rep{margin-top:30px}
.rr{display:grid;grid-template-columns:200px 1fr 120px;gap:20px;align-items:center;min-height:62px;padding:0 14px;border-radius:14px}
.rr:hover{background:var(--soft)}.rr b{font-weight:600;font-size:15px}
.rt{position:relative;height:24px}.rt::before{content:"";position:absolute;left:0;right:0;top:50%;border-top:1px solid var(--line)}
.rt i{position:absolute;top:50%}
.rl{left:calc(var(--ra) * 1%);width:calc((var(--rb) - var(--ra)) * 1%);height:4px;margin-top:-2px;border-radius:4px;background:var(--bgx);transform-origin:left}
.scene.on .rl{animation:grow 1s var(--e) both;animation-delay:calc(.15s + var(--k) * .12s)}
.rd{width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%}.rd.f{left:calc(var(--ra) * 1%);background:#fff;border:2px solid var(--b)}.rd.t{left:calc(var(--rb) * 1%);background:var(--b)}
.rd.mid{left:calc(var(--rm) * 1%);width:9px;height:9px;margin:-4.5px 0 0 -4.5px;background:#fff;border:2px solid var(--ink3)}
.rv{text-align:right;font-weight:700;font-size:17px;letter-spacing:-.02em}.rv small{font-weight:400;font-size:13px;color:var(--ink3)}
.rax{display:grid;grid-template-columns:200px 1fr 120px;gap:20px;padding:6px 14px 0}.rax div{position:relative;height:16px}.rax div span{position:absolute;transform:translateX(-50%);font:500 11px var(--m);color:var(--ink4)}
.foot{margin-top:18px;padding:0 14px;font-size:13px;color:var(--ink3)}
.aw{margin:auto;text-align:center}.awm{display:grid;place-items:center;width:132px;height:132px;margin:0 auto 26px;border-radius:36px;background:var(--soft)}
.awm img{width:76px;height:76px;object-fit:contain}.scene.on .awm{animation:land .9s cubic-bezier(.3,1.4,.5,1) both}@keyframes land{from{transform:scale(.6) rotate(-8deg);opacity:0}}
.awt{margin-top:8px;font-weight:700;font-size:56px;letter-spacing:-.05em;line-height:1}.pill.dk{margin:20px auto 0}

/* projects: the device is the picture */
.hero-t{margin-top:6px;font-weight:700;font-size:52px;letter-spacing:-.05em;line-height:1}
.pc{display:flex;align-items:baseline;gap:6px;font:500 13px var(--m);color:var(--ink3)}.pc b{font:700 30px var(--f);color:var(--ink);letter-spacing:-.04em}
.devs{container-type:size;position:relative;flex:1;margin-top:22px;border-radius:22px;background:var(--soft);overflow:hidden;min-height:0}
.dev{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;transform:translateY(24px) scale(.98);transition:opacity .45s var(--e),transform .6s var(--e)}
.dev.on{opacity:1;transform:none}
.bw{width:min(88cqw,calc((90cqh - 40px) * 1.7));border-radius:14px;background:#fff;box-shadow:0 0 0 1px var(--line),0 30px 60px -36px rgba(20,22,27,.45);overflow:hidden}
.bb{display:flex;align-items:center;gap:6px;padding:10px 14px;border-bottom:1px solid var(--line);font:500 12px var(--m);color:var(--ink3)}.bb i{width:8px;height:8px;border-radius:50%;background:var(--line2)}.bb span{margin-left:8px}
.bs{position:relative;aspect-ratio:16/9.4}.bs img,.pp img{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .6s var(--e)}
.bs img{object-fit:contain;object-position:top}.bs img.on,.pp img.on{opacity:1}
.dev.phone{gap:4%}.ph{height:84%;aspect-ratio:9/19.5;padding:6px;border-radius:30px;background:#0b0d12;box-shadow:0 30px 50px -30px rgba(20,22,27,.6);transform:translateY(30px);opacity:0;transition:transform .7s var(--e),opacity .5s var(--e);transition-delay:calc(var(--k) * 90ms)}
.dev.phone.on .ph{transform:none;opacity:1}
.ps{width:100%;height:100%;border-radius:24px;overflow:hidden;background:#000}.ps img{width:100%;height:100%;object-fit:cover;object-position:top}
.pp{position:absolute;inset:5%;border-radius:18px;overflow:hidden}.pp img{object-fit:cover}

/* beyond */
.scene[data-scene=beyond]{padding:20px}
.mos{flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);gap:10px;min-height:0}
.mos figure{position:relative;border-radius:18px;overflow:hidden;background:var(--soft)}.mos figure.f{grid-column:span 2;grid-row:span 2}
.mos img{width:100%;height:100%;object-fit:cover;transition:transform .9s var(--e)}.mos figure:hover img{transform:scale(1.05)}
.mos figcaption{position:absolute;left:10px;bottom:10px;padding:6px 11px;border-radius:999px;background:rgba(255,255,255,.94);font-size:12.5px;font-weight:600}
.scene.on .mos figure{animation:tile .7s var(--e) both;animation-delay:calc(var(--k) * 70ms)}@keyframes tile{from{opacity:0;transform:scale(.94)}}
.mos figure:nth-child(n+6){grid-row:3}

/* contact: one ink sheet */
.final{padding:40px 32px 32px}
.fin{display:grid;grid-template-columns:1.2fr 1fr;gap:40px;align-items:end;padding:72px 64px;border-radius:32px;background:var(--ink);color:#fff}
.fin h2{font-weight:600;font-size:clamp(64px,8vw,120px);line-height:.92;letter-spacing:-.06em}.fin h2 em{font-style:normal;color:#8eaaf7}
.fin p{max-width:52ch;color:#b6bcc8;font-size:17px}
.fin .row{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}
.fin a,.fin button{display:inline-flex;align-items:center;min-height:48px;padding:0 20px;border-radius:999px;border:1px solid rgba(255,255,255,.24);background:transparent;color:#fff;font-weight:600;font-size:15px;text-decoration:none;cursor:pointer}
.fin a.w{background:#fff;color:var(--ink);border-color:#fff}
.foot-s{display:flex;justify-content:space-between;padding:0 32px 28px;font:500 12px var(--m);color:var(--ink3)}
html:not(.js) .scene.first{opacity:1;visibility:visible;transform:none}
.dev img,.mos img{cursor:zoom-in}
.vw{padding:0;border:0;background:transparent;max-width:94vw;max-height:94vh;overflow:visible}
.vw::backdrop{background:rgba(20,22,27,.82);backdrop-filter:blur(6px)}
.vw img{max-width:94vw;max-height:88vh;border-radius:14px;object-fit:contain;animation:vin .35s var(--e)}
@keyframes vin{from{opacity:0;transform:scale(.97)}}
.vw button{position:absolute;top:-14px;right:-14px;width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:var(--ink);font-size:22px;line-height:1;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25)}
@media not all and (min-width:1080px) and (min-height:640px){
 html{scroll-padding-top:64px}
 .top{height:60px;padding:0 16px;grid-template-columns:auto 1fr auto;gap:10px}
 .trk{justify-self:center}.trk a{font-size:0;gap:0;padding:11px 1px}.trk i{width:16px;margin:0 3px}
 .cta{min-height:40px;padding:0 16px;font-size:14px}
 .open{grid-template-columns:minmax(0,1fr);min-height:0;padding:12px 16px 8px;gap:20px}
 .ol{padding:20px 0 0}.lede{font-size:21px}.go{margin-top:24px}
 .glance{grid-template-columns:minmax(0,1fr);padding:14px;border-radius:24px;gap:18px}
 .por{aspect-ratio:4/5;max-height:72svh}.gl{padding:0 4px 4px}
 .hero-n{font-size:clamp(56px,17vw,96px)}.hero-n.yr{font-size:clamp(40px,12vw,72px)}
 .gstats{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:20px}.gstats div,.stats div{padding:11px 12px}
 .gstats b,.stats b{font-size:22px}.gstats b.txt{font-size:18px;margin-top:10px}.gstats span,.stats span{font-size:10.5px}
 .recent li{grid-template-columns:96px minmax(0,1fr);padding:10px 12px}.recent li em{display:none}.recent li b{font-size:14px}
 .sec{padding:0 16px}
 .pin{display:flex;flex-direction:column;height:auto;padding:28px 0 8px;gap:14px}
 .lp{display:contents}
 .sh{order:0;padding:20px 0 0}.sh h2{font-size:34px}.sh p:not(.eb){font-size:16px}
 .stage{order:1;height:auto}.sheet{height:min(620px,84svh);border-radius:24px}
 .sec[data-n="1"] .sheet{height:auto}.sec[data-n="1"] .scene{position:relative;inset:auto}
 .ctl{order:2;border-top:0;padding-top:0}.dots{display:none}.hint{display:none}
 .vp{order:3;flex:none;margin-top:0;transition:height .45s var(--e)}
 .track{height:auto;align-items:flex-start}.step{height:auto;overflow:visible;padding:0}
 .scene{padding:20px 18px}.sh-top{flex-direction:column;gap:12px}
 .stats{flex-wrap:wrap;width:100%;gap:8px}.stats div{min-width:0;flex:1 1 0}
 .gantt{margin-top:14px}.gx{margin-left:120px}.gx span:nth-child(even){display:none}
 .grow{grid-template-columns:24px 86px minmax(0,1fr);gap:8px}.grow .lg{width:24px;height:24px;flex-basis:24px}.grow .lg img{padding:3px}
 .grow b{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gsel{left:-8px;right:-8px}
 .bars{padding:16px 0 0;gap:10px}.bc b{font-size:18px}
 .split{margin-top:0}.sb{height:56px!important}.sb .d{padding-left:12px;font-size:13px}
 .tiles4{grid-template-columns:minmax(0,1fr);gap:6px;margin-top:14px}.tiles4 div{padding:9px 12px}.tiles4 b{font-size:20px;margin-top:3px}.tiles4 small{margin-top:2px}
 .lc{margin-top:10px}.lc text{font-size:22px}.lc .vl{font-size:24px}.lc .cv{stroke-width:7}.lc .pt{stroke-width:5}
 .rep{margin-top:14px}.rr{grid-template-columns:minmax(0,1fr) auto;row-gap:4px;min-height:0;padding:8px 4px}.rr b{font-size:14px}.rt{grid-column:1/-1;grid-row:2}.rv{font-size:15px}
 .rax{grid-template-columns:minmax(0,1fr);padding:4px 4px 0}.rax>span{display:none}.foot{padding:0 4px;margin-top:12px}
 .awm{width:104px;height:104px;border-radius:28px}.awm img{width:60px;height:60px}.awt{font-size:40px}
 .hero-t{font-size:36px}.pc b{font-size:24px}.devs{margin-top:14px;border-radius:16px}.bw{width:min(94cqw,calc((92cqh - 34px) * 1.7))}
 .dev.phone{gap:3%}.ph{height:auto;width:30%;padding:4px;border-radius:18px}.ps{border-radius:14px}.pp{inset:4%}
 .scene[data-scene=beyond]{padding:12px}.mos{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:none;gap:8px}
 .mos figure{aspect-ratio:1}.mos figure.f{grid-column:span 2;grid-row:auto;aspect-ratio:4/3}.mos figure:nth-child(n+6){grid-row:auto}
 .final{padding:28px 16px 20px}.fin{grid-template-columns:minmax(0,1fr);gap:18px;padding:40px 24px;border-radius:24px}.fin h2{font-size:clamp(56px,17vw,96px)}
 .foot-s{padding:0 16px 24px}
}
@media (max-width:560px){.brand>span:last-child{display:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.001ms!important;animation-delay:0s!important;transition-duration:.001ms!important}}
</style></head><body>
<header class="top">
  <a class="brand" href="#top"><span class="mk">LS</span><span>Lee Sam<small>Recruiting leadership</small></span></a>
  <nav class="trk" aria-label="Sections">${['Career', 'Results', 'Built with AI', 'Beyond work'].map((t, i) => `${i ? '<i><b></b></i>' : ''}<a href="#${['career', 'results', 'built', 'beyond'][i]}" data-trk="${i}"><u><span>${i + 1}</span></u>${t}</a>`).join('')}</nav>
  <a class="cta" href="#contact">Contact</a>
</header>
<main id="top">
<section class="open">
  <div class="ol">
    <p class="eb">London · Recruiting leadership</p>
    <h1>Lee Sam</h1>
    <p class="lede">I took Cloudflare’s EMEA recruiting from one recruiter to a record 599 hires in a year.</p>
    <p class="th">3,329 hires from 2018 to 2025. 89% of offers accepted. Only 2.3% came through agencies.</p>
    <p class="th">I also build with AI: internal tools that cut manual work for Cloudflare’s recruiters, and apps of my own.</p>
    <div class="go"><a class="btn" href="#career">Start with the career <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 2v10M3 8l4 4 4-4"/></svg></a><small>or scroll</small></div>
  </div>
  <div class="glance">
    <div class="por"><img src="assets/lee-sam-hero.jpeg" alt="Lee Sam seated by a London office window"></div>
    <div class="gl">
      <p class="lab">In recruiting, 2006 to 2026</p>
      <p class="hero-n"><span data-count="20" data-now>20</span><small>years</small></p>
      <p class="sub">across nine companies, most recently Cloudflare</p>
      <div class="gstats"><div><span>EMEA hires</span><b data-count="3329" data-now>3,329</b><small>2018 to 2025</small></div><div><span>Record year</span><b data-count="599" data-now>599</b><small>FY25 hires</small></div><div><span>Based</span><b class="txt">London</b><small>UK</small></div></div>
      <div class="recent"><p class="lab">Most recent roles</p>
        <ol>${cos[0].roles.map((x, k) => `<li style="--k:${k}"><span class="m">${esc(x.years)}</span><b>${esc(x.title)}</b><em>Cloudflare</em></li>`).join('')}</ol></div>
      <div class="strip"><p class="lab">Career, 2006 to 2026</p>
        <div class="st">${[...companies].map((c, k) => { const sp = SPAN[c.key], a = Math.min(...sp.map(s => s[0])), b = Math.max(...sp.map(s => s[1])); return `<i class="${c.key === 'cloudflare' ? 'cf' : ''}" style="--k:${k};left:${X(a)}%;width:calc(${(X(b) - X(a)).toFixed(2)}% - 3px)"></i>${['hp', 'twitter', 'snap', 'cloudflare'].includes(c.key) ? `<em class="${c.key === 'cloudflare' ? 'cf' : ''}" style="--k:${k};left:${((+X(a) + +X(b)) / 2).toFixed(1)}%">${c.key === 'hp' ? 'HP' : c.name}</em>` : ''}`; }).join('')}<span class="now" style="left:${X(2026.55)}%"></span></div>
        <div class="ax"><span>2006</span><span>2013</span><span>2020</span><span>2026</span></div></div>
    </div>
  </div>
</section>
${storyF()}
<section class="final" id="contact"><div class="fin"><div><h2>Let’s <em>talk.</em></h2></div><div><p>For introductions, conversations or quiet enquiries about VP+ executive search, AI-era recruiting operations, and talent systems for companies being rebuilt around AI.</p>
  <div class="row"><a class="w" href="mailto:lee.sam78@gmail.com">lee.sam78@gmail.com →</a><button type="button" data-copy>Copy email</button><a href="#top">Back to top</a></div></div></div></section>
<dialog class="vw" aria-label="Full-size image"><img alt=""><button type="button" aria-label="Close" data-vclose>×</button></dialog>
<footer class="foot-s"><span>© 2026 Lee Sam</span><span>London, UK</span></footer>
</main>
<script>
const D=${JSON.stringify(DATA)};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function count(el){const to=+el.dataset.count,dec=+(el.dataset.dec||0),t0=performance.now(),d=1300;if(RM){el.textContent=to.toLocaleString('en-GB',{minimumFractionDigits:dec,maximumFractionDigits:dec});return}
 (function f(t){const p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,3);el.textContent=(to*e).toLocaleString('en-GB',{minimumFractionDigits:dec,maximumFractionDigits:dec});if(p<1)requestAnimationFrame(f)})(t0)}
$$('[data-now]').forEach(count);
let cyc=null;
function swapText(el,txt){if(el.textContent===txt)return;el.textContent=txt;el.classList.remove('swap');void el.offsetWidth;el.classList.add('swap')}
function setCareer(ci,ri){const c=D.cos[ci],r=c.roles[ri];
 swapText($('[data-c-lab]'),c.name+' · '+r.title);swapText($('[data-c-hero]'),r.years.replace(' — ','–'));
 $('[data-c-sub]').textContent=c.roles.length>1?'Role '+(c.roles.length-ri)+' of '+c.roles.length+' at '+c.name:c.name;
 const st=$('[data-c-stats]');st.innerHTML=r.proofs.map(p=>'<div><span>'+p[1]+'</span><b>'+p[0]+'</b></div>').join('');st.classList.remove('swap');void st.offsetWidth;st.classList.add('swap');
 $$('.grow').forEach(g=>{const on=+g.dataset.ci===ci;g.classList.toggle('on',on);g.querySelectorAll('.gbar').forEach(b=>b.classList.toggle('on',on&&+b.dataset.ri===ri))});
 const row=$('.grow[data-ci="'+ci+'"]'),sel=$('.gsel');sel.style.height=row.offsetHeight+'px';sel.style.transform='translateY('+row.offsetTop+'px)'}
function setProj(pi){const p=D.projects[pi];swapText($('[data-p-lab]'),p.org+' · '+p.type);swapText($('[data-p-title]'),p.title);$('[data-p-n]').textContent=pi+1;
 $$('.dev').forEach(d=>d.classList.toggle('on',+d.dataset.pi===pi));}
const DESK=matchMedia('(min-width:1080px) and (min-height:640px)'),secs=$$('.sec'),idx=secs.map(()=>-1);let active=-1;
function fit(sec){const vp=sec.querySelector('.vp'),i=idx[+sec.dataset.sec];if(DESK.matches||i<0){vp.style.height='';return}vp.style.height=sec.querySelectorAll('.step')[i].offsetHeight+'px'}
function go(si,i){const sec=secs[si],n=+sec.dataset.n;i=Math.max(0,Math.min(n-1,i));if(idx[si]===i)return;idx[si]=i;
 const cards=[...sec.querySelectorAll('.step')],s=D.steps[+cards[i].dataset.step];
 sec.querySelector('.track').style.transform='translateX(calc('+(-i)+' * (100% + 32px)))';fit(sec);
 cards.forEach((c,j)=>c.classList.toggle('on',j===i));
 const ctr=sec.querySelector('.ctr b');if(ctr){ctr.textContent=i+1;sec.querySelectorAll('.dots button').forEach((d,j)=>d.classList.toggle('on',j===i));
  sec.querySelector('[data-dir="-1"]').disabled=i===0;sec.querySelector('[data-dir="1"]').disabled=i===n-1}
 const sheet=sec.querySelector('.sheet'),t=sheet.querySelector('[data-scene="'+s.scene+'"]');
 if(!t.classList.contains('on')){sheet.querySelectorAll('.scene.on').forEach(x=>x.classList.remove('on'));t.classList.add('on');t.querySelectorAll('[data-count]:not([data-now])').forEach(count)}
 if(s.scene==='career')setCareer(s.ci,s.ri);if(s.scene==='proj')setProj(s.pi)}
function step(si,i){const sec=secs[si],n=+sec.dataset.n;i=Math.max(0,Math.min(n-1,i));
 go(si,i)}
function tick(){let cur=-1;secs.forEach((sec,si)=>{if(sec.getBoundingClientRect().top<innerHeight*.5)cur=si});
 const fin=$('#contact').getBoundingClientRect().top<innerHeight*.5;
 if(cur>=0&&!fin&&idx[cur]<0)go(cur,0);
 const a=fin?4:cur;if(a!==active){active=a;$$('[data-trk]').forEach((el,i)=>{el.classList.toggle('on',i===a);el.classList.toggle('done',i<a)});$$('.trk i b').forEach((b,i)=>b.style.width=i<a?'100%':'0')}}
secs.forEach((sec,si)=>{sec.querySelectorAll('.arw').forEach(b=>b.addEventListener('click',()=>step(si,idx[si]+ +b.dataset.dir)));
 sec.querySelectorAll('.dots button').forEach(b=>b.addEventListener('click',()=>step(si,+b.dataset.i)));
 let acc=0,lock=0;sec.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();if(lock)return;acc+=e.deltaX;if(Math.abs(acc)>40){step(si,idx[si]+(acc>0?1:-1));acc=0;lock=1;setTimeout(()=>lock=0,550)}},{passive:false});
 let x0=null,y0=0;sec.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});sec.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)step(si,idx[si]+(dx<0?1:-1));x0=null});
 sec.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>fit(sec)))});
addEventListener('keydown',e=>{if($('.vw').open||active<0||active>3||e.target.closest('input,textarea'))return;if(e.key==='ArrowRight'){e.preventDefault();step(active,idx[active]+1)}if(e.key==='ArrowLeft'){e.preventDefault();step(active,idx[active]-1)}});
let q=0;addEventListener('scroll',()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;tick()})},{passive:true});
addEventListener('resize',()=>{const i=idx[0];if(i>=0){const s=D.steps[+secs[0].querySelectorAll('.step')[i].dataset.step];setCareer(s.ci,s.ri)}secs.forEach(fit)});
const vw=$('.vw');$$('.dev img,.mos img').forEach(im=>im.addEventListener('click',()=>{vw.querySelector('img').src=im.currentSrc||im.src;vw.querySelector('img').alt=im.alt;vw.showModal()}));
vw.addEventListener('click',e=>{if(e.target===vw||e.target.closest('[data-vclose]'))vw.close()});
tick();
$('[data-copy]').addEventListener('click',e=>{navigator.clipboard&&navigator.clipboard.writeText('lee.sam78@gmail.com');e.target.textContent='Copied';setTimeout(()=>e.target.textContent='Copy email',2000)});
</script></body></html>`;
fs.writeFileSync(OUT, html);
console.log('wrote', OUT, html.length, 'bytes,', steps.length, 'steps');
