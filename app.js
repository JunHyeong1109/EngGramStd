{
// ---------- helpers ----------
const $ = s => document.querySelector(s), view = $('#view'), head = $('#head');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pad = n => String(n).padStart(2, '0');
const bare = s => s.replace(/\p{Extended_Pictographic}\uFE0F?\s*/gu, '').trim();
const BL = '<span class="blank" role="img" aria-label="빈칸"></span>';
// Keep -ify, V-ing, e-mail and '~와' in one piece at the end of a line.
const glue = s => /\]\(http/.test(s) ? s : s.replace(/[A-Za-z]*(?:-[A-Za-z]+)+/g, w => w.length > 24 ? w : `<span class="nb">${w}</span>`).replace(/~(?=[가-힣])/g, '~\u2060');
const inl = s => glue(esc(bare(s))).replace(/_{5,}/g, BL).replace(/`(.+?)`/g, (m, c) => `<code${c.replace(/<[^>]+>/g, '').length <= 24 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, (m, t, u) => { const a = u.match(/blob\/Adv-Day(\d\d)\//); return a ? `<a href="#adv-${a[1]}">${t}</a>` : `<a href="${u}">${t}</a>`; });
const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

// Small Markdown renderer for the lesson files (headings, lists, tables, quotes).
function md(src) {
  const L = src.replace(/\r/g, '').split('\n'); let i = 0, out = '';
  const isList = l => /^(\d+\.|-) /.test(l);
  while (i < L.length) {
    const l = L[i];
    if (!l.trim() || /^---+$/.test(l)) { i++; continue; }
    if (/^#{2,4} /.test(l)) { const h = /^## /.test(l) ? 'h2' : 'h3'; out += `<${h}>${inl(l.replace(/^#+ /, ''))}</${h}>`; i++; continue; }
    if (l[0] === '|') {
      const t = []; while (i < L.length && L[i][0] === '|') t.push(cells(L[i++]));
      const h = t[0], many = h.length > 2;
      out += `<div class="scroll"><table class="${many ? 'stack' : ''}"><thead><tr>${h.map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${t.slice(2).map(r => `<tr>${r.map((c, k) => `<td data-l="${esc(h[k] || '')}">${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      continue;
    }
    if (l[0] === '>') {
      const q = []; while (i < L.length && L[i][0] === '>') q.push(L[i++].replace(/^> ?/, ''));
      const body = q.join('\n'), tip = /💡/.test(body);
      out += tip ? `<div class="tip">${md(body).replace(/ ([①-⑨]) /g, '<br>$1 ')}</div>` : `<blockquote>${md(body)}</blockquote>`;
      continue;
    }
    if (isList(l)) {
      const ol = /^\d/.test(l), items = [];
      while (i < L.length) {
        if (isList(L[i]) && /^\d/.test(L[i]) === ol) items.push([L[i++].replace(/^(\d+\.|-) /, '')]);
        else if (/^ {2,}\S/.test(L[i])) items.at(-1).push(L[i++].replace(/^ {2,3}/, ''));
        else if (!L[i].trim() && i + 1 < L.length && (/^ {2,}\S/.test(L[i + 1]) || isList(L[i + 1]))) { items.at(-1).push(''); i++; }
        else break;
      }
      out += `<${ol ? 'ol' : 'ul'}>${items.map(x => `<li>${md(x.join('\n'))}</li>`).join('')}</${ol ? 'ol' : 'ul'}>`;
      continue;
    }
    const p = []; while (i < L.length && L[i].trim() && !/^(#{2,4} |\||>)/.test(L[i]) && !(p.length && isList(L[i]))) p.push(L[i++]);
    out += `<p>${p.map(x => inl(x) + (/ {2}$/.test(x) ? '<br>' : ' ')).join('')}</p>`;
  }
  return out;
}

// ---------- lesson parsing ----------
function numbered(text) {
  const items = [], pre = [], post = [];
  for (const l of text.split('\n')) {
    const m = l.match(/^(\d+)\. (.*)/);
    if (m && +m[1] === items.length + 1 && !post.some(x => x.trim())) items.push([m[2]]);
    else if (items.length && (/^\s/.test(l) || !l) && !post.some(x => x.trim())) items.at(-1).push(l.replace(/^ {1,3}/, ''));
    else (items.length ? post : pre).push(l);
  }
  return { items: items.map(x => x.join('\n').trim()), pre: pre.join('\n').trim(), post: post.join('\n').trim() };
}
const split = s => {
  const [front, rest = ''] = s.split('<details>'), [a, after = ''] = rest.split('</details>');
  return { front, ans: a.replace(/<summary>.*<\/summary>/, '').trim(), after: after.replace(/^---$/m, '').trim() };
};
const opts = b => Object.fromEntries([...b.matchAll(/\(([A-D])\) (.+?) *$/gm)].map(m => [m[1], m[2]]));
function parse(text) {
  const secs = text.split(/^## /m).slice(1), at = k => secs.findIndex(s => s.split('\n')[0].includes(k + '단계.'));
  const body = k => { const s = secs[at(k)]; return s.slice(s.indexOf('\n') + 1); };
  const name = k => bare(secs[at(k)].split('\n')[0]).replace(/^\d단계\. /, '');
  const D = { names: {} };
  for (const k of [1, 2, 3, 4, 5, 6, 7, 8]) D.names[k] = name(k);
  const simple = k => {
    const { front, ans, after } = split(body(k)), f = numbered(front); let answers, note, raw;
    if (/^\|/m.test(ans)) {
      const rows = ans.split('\n').filter(l => l[0] === '|').map(cells);
      answers = rows.slice(2).map(r => `<dl>${r.slice(1).map((c, i) => `<dt>${inl(rows[0][i + 1])}</dt><dd>${inl(c)}</dd>`).join('')}</dl>`);
      note = ans.split('\n').filter(l => l[0] !== '|').join('\n');
    } else { const a = numbered(ans); raw = a.items; answers = a.items.map(md); note = a.post; }
    return [{ title: '', pre: f.pre, items: f.items, answers, raw, note: [note, after].join('\n\n') }];
  };
  D[1] = simple(1); D[3] = simple(3);
  D[2] = secs.slice(at(2), at(3)).map((s, i) => '## ' + (i ? s : s.replace(/2단계\. /, ''))).join('\n');
  // Part 5
  const p5 = split(body(4)), a5 = numbered(p5.ans);
  D.q5 = p5.front.split(/^(?=\*\*\d+\.\*\*)/m).slice(1).map((b, i) => ({ n: i + 1, q: b.match(/^\*\*\d+\.\*\* (.+?) *$/m)[1], o: opts(b.slice(b.indexOf('\n'))), a: a5.items[i].match(/^\*\*\(([A-D])\)/)[1], e: a5.items[i].replace(/^\*\*.+?\*\* — /, '') }));
  D.types = a5.post.split('\n').filter(l => l[0] === '|').slice(2).map(cells).map(r => ({ t: r[0], n: r[1].split(',').map(Number), s: r[2] }));
  // Part 6
  const p6 = split(body(5));
  D.p6 = p6.front.split(/^### /m).slice(1).map((b, i) => {
    const qs = b.split(/^(?=\*\*\(\d\)\*\* *$)/m), al = n => p6.ans.match(new RegExp(`^- \\*\\*\\(${n}\\)\\*\\* \\*\\*\\(([A-D])\\) .+?\\*\\* — (.+)$`, 'm'));
    const tr = p6.ans.match(new RegExp(`\\*\\*지문 ${i + 1} 해석\\*\\*\\n([\\s\\S]+?)(?=\\n\\*\\*지문 |$)`));
    return { title: b.split('\n')[0], text: qs[0].split('\n').filter(l => l[0] === '>').map(l => l.replace(/^> ?/, '')).join('\n'), tr: tr ? tr[1] : '', qs: qs.slice(1).map(x => { const n = +x.match(/\((\d)\)/)[1], m = al(n); return { n, o: opts(x.slice(x.indexOf('\n'))), a: m[1], e: m[2] }; }) };
  });
  // Exercises with sub-groups
  for (const k of [6, 7]) {
    const { front, ans } = split(body(k)), as = ans.split(/^\*\*([^*\n]+)\*\*$/m);
    D[k] = front.split(/^### /m).slice(1).map(g => {
      const title = g.split('\n')[0].trim(), f = numbered(g.slice(g.indexOf('\n') + 1)), j = as.indexOf(title);
      const a = numbered(as[j + 1] || '');
      return { title, pre: f.pre, items: f.items, answers: a.items.map(md), note: '' };
    });
    if (as[0].trim()) D[k][0].top = as[0];
  }
  const s8 = body(8);
  D.voc = s8.split('\n').filter(l => /^\| \d/.test(l)).map(cells).map(r => ({ n: +r[0], w: r[1], m: r[2], p: r[3] }));
  D.chk = [...s8.matchAll(/^- \[ \] (.+)$/gm)].map(m => m[1]);
  D.after = s8.slice(s8.lastIndexOf('- [ ]')).split('\n').slice(1).join('\n');
  return D;
}

// ---------- saved state: one map per day, each value stamped so two devices can merge ----------
const KEY = 'grammar-v2'; let ST = {}, LS = [], col = null, ready = false;
try { ST = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const get = (d, k) => ST[d]?.[k]?.v ?? null;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch {} };
function put(d, k, v) { (ST[d] ??= {})[k] = { v, t: Math.max(Date.now(), (ST[d][k]?.t || 0) + 1) }; keep(); queue(d); }
const dirty = new Set(); let timer = 0, busy = false;
function queue(d) { dirty.add(d); clearTimeout(timer); timer = setTimeout(flush, 1000); }
async function flush() {
  if (!col || !ready || busy) return; busy = true;
  while (dirty.size) {
    const d = [...dirty][0]; dirty.delete(d);
    try { await col.doc(d).set({ k: JSON.parse(JSON.stringify(ST[d])) }); say('기록 저장됨'); }
    catch (e) { say('이 브라우저에만 저장됨'); if (e?.code === 'unavailable') { dirty.add(d); setTimeout(flush, 8000 + Math.random() * 4000); } break; }
  }
  busy = false;
}
const say = t => { $('#sync').textContent = t; };
async function connect() {
  say('이 브라우저에만 저장됨');
  if (!window.claude?.use) return;
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = await user?.id();
  if (!db || !id) return;
  col = db.collection('data/users/' + id);
  col.onSnapshot(s => {
    let changed = false; const behind = new Set(Object.keys(ST));
    for (const doc of s.docs) {
      const d = doc.id, r = doc.data()?.k; if (!r) continue;
      const m = ST[d] ??= {}; let mine = false;
      for (const k in r) if (!m[k] || r[k].t > m[k].t) { m[k] = { v: r[k].v, t: r[k].t }; changed = true; }
      for (const k in m) if (!r[k] || m[k].t > r[k].t) mine = true;
      if (!mine) behind.delete(d);
    }
    if (changed) { keep(); if (!C && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) route(false); }
    if (!s.metadata.fromCache && !ready) { ready = true; say('기록 저장됨'); behind.forEach(d => dirty.add(d)); flush(); }
  }, () => { col = null; say('이 브라우저에만 저장됨'); });
}

// ---------- scoring ----------
const testing = d => get(d, 'start') && !get(d, 'end');
const shown = (d, n) => testing(d) ? false : !!(get(d, 'a5_' + n) || get(d, 'end'));
const score = (d, p, key) => [...key].reduce((r, c, i) => { const v = get(d, `a${p}_${i + 1}`); if (v) r.done++; if (v === c) r.ok++; return r; }, { done: 0, ok: 0 });
const isWrong = (d, n, key) => { const v = get(d, 'a5_' + n); return shown(d, n) && v !== key[n - 1]; };

// ---------- pieces ----------
function omr(d, key) {
  const s = score(d, 5, key), t = testing(d);
  return `<div class="omr" id="omr"><header><span>${nm(d)} 답안지</span><span>${t ? `${s.done}/30 표시` : s.done ? `${s.ok}개 정답 / ${s.done}개 풀이` : 'Part 5, 30문제'}</span></header><ol>${[...key].map((c, i) => {
    const n = i + 1, v = get(d, 'a5_' + n), sh = shown(d, n);
    return `<li class="${sh && v !== c ? 'no' : ''}"><a href="#${d}-4" data-go="${n}" aria-label="${n}번 ${v ? v + ' 선택' : '미응답'}"><b>${n}</b>${[...'ABCD'].map(x => `<i class="${v === x ? 'on' : ''} ${sh && x === c ? 'key' : ''}"></i>`).join('')}</a></li>`;
  }).join('')}</ol></div>`;
}
function quiz(d, p, q) {
  const v = get(d, `a${p}_${q.n}`), sh = p === 5 ? shown(d, q.n) : !!v, long = Object.values(q.o).some(x => x.length > 30), f = get(d, `f_${q.n}`);
  return `<div class="quiz" id="q${p}_${q.n}"><div class="t"><b>${p === 6 ? `(${q.n})` : q.n + '.'}</b><span>${q.q ? inl(q.q) : '빈칸에 알맞은 것을 고르세요.'}</span>${p === 5 ? `<button class="flag" data-flag="${q.n}" aria-pressed="${!!f}" aria-label="${q.n}번 헷갈림 표시" title="헷갈리는 문제로 표시">${f ? '▲' : '△'}</button>` : ''}</div>
<div class="opts ${long ? 'long' : ''}">${Object.entries(q.o).map(([k, t]) => `<button id="o${p}_${q.n}${k}" data-pick="${p}_${q.n}_${k}" aria-pressed="${v === k}" ${sh ? 'disabled' : ''} class="${sh && k === q.a ? 'key' : sh && v === k ? 'bad' : ''}"><em>${k}</em><span>${inl(t)}</span>${sh && k === q.a ? '<i>✓</i>' : sh && v === k ? '<i>✗</i>' : ''}</button>`).join('')}</div>
${sh ? `<div class="ans ${v === q.a ? 'good' : 'wrong'}" role="status"><p class="verdict">${v === q.a ? '정답입니다' : v ? `오답입니다. 정답은 (${q.a})` : `풀지 않았습니다. 정답은 (${q.a})`}</p>${md(q.e)}</div>` : ''}</div>`;
}
function exercise(d, k, groups) {
  return groups.map((g, gi) => `${g.title ? `<h3>${esc(g.title)}</h3>` : ''}${g.top ? md(g.top) : ''}${md(g.pre)}<ol class="ex">${g.items.map((it, i) => item(d, k, gi, i, it, g.answers[i])).join('')}</ol>${g.note?.trim() ? `<div class="notes">${md(g.note)}</div>` : ''}`).join('');
}
function item(d, k, gi, i, it, ans) {
  const id = `${k}_${gi}_${i + 1}`, r = get(d, 'r' + id), g = get(d, 'g' + id), t = get(d, 't' + id) || '';
  const field = k === 1 ? '' : k === 7 ? `<textarea id="t${id}" data-text aria-label="${i + 1}번 답" lang="en" placeholder="영어로 써 보세요">${esc(t)}</textarea>` : `<input id="t${id}" data-text aria-label="${i + 1}번 답" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${k === 3 ? '분석한 내용을 적어 보세요' : '답을 적어 보세요'}" value="${esc(t)}">`;
  return `<li id="i${id}"><div class="q"><b>${i + 1}.</b><div>${md(it)}</div></div><div class="in">${field}${r ? `<div class="ans" role="status">${ans || ''}</div><div class="self"><button data-self="${id}:o" aria-pressed="${g === 'o'}">맞았어요</button><button data-self="${id}:x" aria-pressed="${g === 'x'}">틀렸어요</button><button data-rev="${id}">정답 접기</button></div>` : `<button data-rev="${id}">정답 보기</button>`}</div></li>`;
}

// ---------- views ----------
const cache = {}; const lesson = d => cache[d] ??= fetch(`data/${d}.txt`).then(r => { if (!r.ok) throw r.status; return r.text(); }).then(X[d] ? parse : parseWords).catch(e => { delete cache[d]; throw e; });
const MIN = [0, 10, 45, 25, 40, 15, 15, 20, 10], SHORT = ['', '진단', '이론', '분석', 'Part 5', 'Part 6', '빈칸·오류', '영작', '어휘'];
const doneN = d => [1, 2, 3, 4, 5, 6, 7, 8].filter(k => get(d, 'done_' + k)).length;
const open = () => LS.filter(x => x.key5);
let cur = null, X = {};   // cur: {d, k, L}; X: lessons by id

const nm = d => `${d[0] === 'a' ? '고급' : '기본'} Day ${X[d].n}`;
const nextStep = d => [1, 2, 3, 4, 5, 6, 7, 8].find(k => !get(d, 'done_' + k)) || 1;
// The lesson touched last; when it is finished, the one after it.
function current() {
  const t = x => Math.max(0, ...Object.values(ST[x.id] || {}).map(v => v.t));
  const x = open().filter(t).sort((a, b) => t(b) - t(a))[0]; if (!x) return X['basic-01'];
  const y = LS[LS.indexOf(x) + 1]; return doneN(x.id) === 8 && y?.key5 && y.id[0] === x.id[0] ? y : x;
}
const row = (href, n, t, desc, s, p) => `<a href="#${href}"><span class="n">${n}</span><div><b>${esc(t)}</b><span>${esc(desc)}</span></div><div><span>${s}</span>${p === undefined ? '' : `<div class="bar"><i style="width:${p * 100}%"></i></div>`}</div></a>`;
function lessonRow(x) { const d = x.id, s = score(d, 5, x.key5), c = doneN(d); return row(d, x.n, x.title, x.desc, `${c === 8 ? '완료' : `${c}/8단계`}${s.done && !testing(d) ? `, Part 5 ${s.ok}/${s.done}` : ''}`, c / 8); }
function home() {
  const x = current(), d = x.id, fresh = !ST[d], o = open(), B = o.filter(y => y.id[0] === 'b'), A = o.filter(y => y.id[0] === 'a'), fin = L => L.filter(y => doneN(y.id) === 8).length;
  head.innerHTML = `<div class="hero"><div><h1>영문법 학습장</h1><p style="margin-top:14px"><b>${nm(d)}. ${esc(x.title)}</b></p><p>${esc(x.desc)}</p><a class="btn" href="#${d}-${nextStep(d)}">${fresh ? '공부 시작하기' : '이어서 공부하기'}</a></div>${omr(d, x.key5)}</div>`;
  const w = row('words', 234, '단어장', '자동사·타동사와 불규칙 동사를 유형별로 골라 외웁니다.', '234개 단어');
  view.innerHTML = `<section class="pad"><div class="w"><h2>무엇을 공부할까요?</h2><div class="days">${row('basic', 45, '기본 과정', '품사부터 전치사 + 동명사까지 45일 동안 기초 문법을 다집니다.', `${fin(B)}/${B.length}일 완료`, fin(B) / B.length)}${row('adv', A.length, '고급 과정', `고난도 TOEIC 문법을 다룹니다. 최신 레슨은 Day ${A.at(-1).n} ${A.at(-1).title}입니다.`, `${fin(A)}/${A.length}일 완료`, fin(A) / A.length)}${w}</div></div></section>`;
}
function course(c) {
  const all = LS.filter(x => x.id.startsWith(c)), o = all.filter(x => x.key5), rest = all.filter(x => !x.key5), adv = c === 'adv';
  head.innerHTML = `<div class="dayhead"><h1>${adv ? '고급 과정' : '기본 과정'}</h1><p>${adv ? `45일 중 ${o.length}일 레슨을 공부할 수 있습니다.` : '하루 한 과씩 45일 동안 공부하는 기초 문법입니다.'}</p></div>`;
  view.innerHTML = `<section class="pad"><div class="w"><div class="days">${o.map(lessonRow).join('')}</div></div></section>${rest.length ? `<section class="pad next"><div class="w"><h2>앞으로 배울 내용</h2><div class="parts">${[...new Set(rest.map(x => x.part))].map(p => `<div><b>${esc(p)}</b><ul>${rest.filter(x => x.part === p).map(x => `<li><b>${x.n}</b>${esc(x.title)}</li>`).join('')}</ul></div>`).join('')}</div></div></section>` : ''}`;
}

// ---------- verb lists ----------
const DECK = { verbs: { n: 116, t: '자동사·타동사', d: '전치사를 붙이는 동사와 붙이지 않는 동사를 유형별로 외웁니다.' }, irregular: { n: 118, t: '불규칙 동사', d: '과거형과 과거분사를 유형별로 외웁니다.' } };
function parseWords(text) {
  const W = [], notes = [], cats = []; let quiz = null, intro = '';
  for (const s of text.split(/^## /m).slice(1)) {
    const t = s.split('\n')[0], body = s.slice(s.indexOf('\n') + 1);
    if (/확인 문제/.test(t)) { const { front, ans } = split(body); quiz = { q: numbered(front).items, a: numbered(ans).items }; continue; }
    if (!/^\| # /m.test(body)) { notes.push('### ' + t + '\n' + body); continue; }
    let h = null, g = t.replace(/^\d+\. /, ''), sub = ''; cats.push(g);
    for (const l of body.split('\n')) {
      if (l.startsWith('### ')) sub = l.slice(4);
      else if (/^\| # /.test(l)) h = cells(l);
      else if (/^\| \d/.test(l)) {
        const c = cells(l), at = k => { const i = h.findIndex(x => x === k); return i < 0 ? '' : c[i]; }, m = c[1].match(/^\*\*(.+?)\*\*(.*)$/), used = ['#', '뜻', '해석'], ex = h.map((x, i) => /예문$/.test(x) ? [x.replace(/ ?예문$/, ''), c[i], c[i + 1]] : 0).filter(Boolean);
        W.push({ n: +c[0], w: m[1], m: at('뜻') || m[2].trim() || '자동사와 타동사로 모두 쓰는 동사', f: h.map((x, i) => i > 1 && !used.includes(x) && !/예문$/.test(x) ? [x, c[i]] : 0).filter(Boolean), ex, c: cats.length, g: sub ? `${g}: ${sub}` : g });
      } else if (l[0] === '>') notes.push(`### ${g}\n${l}`);
    }
  }
  return { W, cats, notes: notes.join('\n\n'), quiz };
}
const TAB = { '': '단어', cards: '카드', quiz: '확인 문제', notes: '정리' };
const wordRow = v => `<div data-s="${esc((v.w + ' ' + v.m).toLowerCase())}"><b lang="en">${esc(v.w)}</b><div class="m"><p>${v.f?.length ? `<strong>${v.f.map(x => inl(x[1])).join(' – ')}</strong> ` : ''}${inl(v.m)}</p>${v.p ? `<small>${inl(v.p)}</small>` : ''}${(v.ex || []).map(x => `<small>${x[0] ? `<b class="kind">${esc(x[0])}</b> ` : ''}<span lang="en">${inl(x[1])}</span><br>${inl(x[2])}</small>`).join('<br>')}</div></div>`;
async function wordsHome() {
  const ks = Object.keys(DECK), Ls = await Promise.all(ks.map(lesson)); if (location.hash !== '#words') return;
  head.innerHTML = `<div class="dayhead"><h1>단어장</h1><p>공부할 유형을 고르면 그 단어만 모아 목록과 카드로 볼 수 있습니다.</p></div>`;
  view.innerHTML = `<div class="w step">${ks.map((d, i) => `<section class="deck"><h2>${DECK[d].t}</h2><p>${DECK[d].d}</p><div class="cats"><a href="#${d}"><b>전체 보기</b><span>${DECK[d].n}개</span></a>${Ls[i].cats.map((c, j) => `<a href="#${d}-g${j + 1}"><b>${inl(c)}</b><span>${Ls[i].W.filter(v => v.c === j + 1).length}개</span></a>`).join('')}<a href="#${d}-quiz"><b>확인 문제</b><span>${Ls[i].quiz.q.length}문제</span></a></div></section>`).join('')}</div>`;
}
function deckView(d, tab, L, g = 0) {
  const W = g ? L.W.filter(v => v.c === g) : L.W, base = g ? `${d}-g${g}` : d, both = tab === '' || tab === 'cards';
  head.innerHTML = `<div class="dayhead"><a class="back" href="#words">← 단어장 목록</a><h1>${DECK[d].t}</h1><p>${DECK[d].d}</p></div>`;
  const nav = `<nav class="steps" aria-label="단어장 메뉴"><div class="w">${Object.entries(TAB).map(([k, t]) => `<a href="#${k === '' || k === 'cards' ? base : d}${k && '-' + k}" ${k === tab ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</div></nav>`;
  let b;
  if (tab === 'cards') b = '<div id="cards"></div>';
  else if (tab === 'notes') b = `<div class="read">${md(L.notes)}</div>`;
  else if (tab === 'quiz') b = `<p>괄호 안에서 알맞은 것을 고르세요.</p><div class="read">${L.quiz.q.map((q, i) => pair(d, q, L.quiz.a[i], i + 1)).join('')}</div><div class="tools"><button data-clearpairs>처음부터 다시</button></div>`;
  else b = `<input id="find" type="search" aria-label="단어 찾기" placeholder="단어나 뜻으로 찾기" style="max-width:420px"><div class="tools"><button data-vmask aria-pressed="false">뜻 가리기</button></div><div id="voc">${[...new Set(W.map(v => v.g))].map(g => `<div class="grp"><h3>${inl(g)}</h3><div class="voc">${W.filter(v => v.g === g).map(v => wordRow(v)).join('')}</div></div>`).join('')}</div>`;
  const pick = both ? `<label class="cat">유형<select id="cat"><option value="${d}">전체 (${L.W.length}개)</option>${L.cats.map((c, i) => `<option value="${d}-g${i + 1}" ${g === i + 1 ? 'selected' : ''}>${esc(c)} (${L.W.filter(v => v.c === i + 1).length}개)</option>`).join('')}</select></label>` : '';
  view.innerHTML = nav + `<div class="w step">${pick}${b}</div>`;
  if (tab === 'cards') startCards(d, W);
}
function pair(d, q, a, n) {
  const m = q.match(/\((.+?) \/ (.+?)\)/), right = a.match(/^\*\*(.+?)\*\*/)[1], v = get(d, 'p_' + n);
  return `<div class="quiz" id="p${n}"><div class="t"><b>${n}.</b><span lang="en">${inl(q.replace(m[0], '______'))}</span></div><div class="opts">${[m[1], m[2]].map(o => `<button id="p${n}${esc(o).replace(/ /g, '-')}" data-pair="${n}:${esc(o)}" aria-pressed="${v === o}" ${v ? 'disabled' : ''} class="${v && o === right ? 'key' : v === o ? 'bad' : ''}">${esc(o)}${v && o === right ? '<i>✓</i>' : v === o ? '<i>✗</i>' : ''}</button>`).join('')}</div>${v ? `<div class="ans ${v === right ? 'good' : 'wrong'}" role="status"><p class="verdict">${v === right ? '정답입니다' : `오답입니다. 정답은 ${esc(right)}`}</p>${md(a.replace(/^.+? — /, ''))}</div>` : ''}</div>`;
}
let C = null;   // flash-card session: {d, all, list, i, back, typed, ok}
let MODE = 'see'; try { if (localStorage.getItem('grammar-card-mode') === 'type') MODE = 'type'; } catch {}
function startCards(d, all) {
  const list = [...all];
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  C = { d, all, list, i: 0, back: false, typed: null, ok: 0 }; card(false);
}
const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’`]/g, "'").replace(/[-\s]+/g, ' ').trim();
// What has to be typed: both past forms for irregular verbs, the word itself everywhere else.
const asks = (d, v) => d === 'irregular' ? v.f.map(x => ({ l: x[0], a: x[1] })) : [{ l: '영어 단어', a: v.w }];
const right = (x, s) => x.a.split('/').map(norm).includes(norm(s));
function clue(v) {
  if (v.ex) return `<p><span lang="en">${inl(v.ex[0][1].replace(/\*\*.+?\*\*/g, '______'))}</span><br><span class="so">${inl(v.ex[0][2])}</span></p>`;
  const i = v.p.toLowerCase().indexOf(v.w.toLowerCase());
  return `<p class="so">${i < 0 ? inl(v.p.match(/\((.+)\)$/)?.[1] || '') : inl(v.p.slice(0, i) + '______' + v.p.slice(i + v.w.length))}</p>`;
}
function card(focus = true) {
  const el = $('#cards'); if (!el) return; const { d, list, i, back, typed } = C, v = list[i], irr = d === 'irregular', type = MODE === 'type';
  const modes = `<div class="tools" role="group" aria-label="카드 방식"><button data-mode="see" aria-pressed="${!type}">눈으로 풀기</button><button data-mode="type" aria-pressed="${type}">입력하기</button></div>`;
  if (!v) { el.innerHTML = `${modes}<div class="card"><h3>카드를 모두 봤습니다</h3>${type ? `<p>${list.length}개 중 ${C.ok}개를 맞혔습니다.</p>` : ''}<button class="main" data-cards>처음부터 다시</button></div>`; return; }
  const q = asks(d, v), forms = v.f?.length ? `<p><strong>${v.f.map(x => inl(x[1])).join(' – ')}</strong></p>` : '';
  const ex = v.ex ? v.ex.map(x => `<p>${x[0] ? `<b class="kind">${esc(x[0])}</b> ` : ''}<span lang="en">${inl(x[1])}</span><br><span class="so">${inl(x[2])}</span></p>`).join('') : `<p class="so">${inl(v.p || '')}</p>`;
  const word = `<div class="big" lang="en">${esc(v.w)}</div>`, next = `<button class="main" data-next>다음 단어</button>`;
  let b;
  if (!type) b = word + (back ? `<div role="status">${forms}<p>${inl(v.m)}</p>${ex}</div>${next}` : '<button class="main" data-turn>뜻 보기</button>');
  else if (back) b = `${word}<div role="status">${q.map((x, k) => { const g = right(x, typed[k]); return `<div class="ans ${g ? 'good' : 'wrong'}"><p class="verdict">${irr ? esc(x.l) + ': ' : ''}${g ? '정답입니다' : `오답입니다. 정답은 ${esc(x.a)}`}</p>${g ? '' : `<p>입력한 답: ${esc(typed[k].trim() || '없음')}</p>`}</div>`; }).join('')}${irr ? '' : forms}<p>${inl(v.m)}</p>${ex}</div>${next}`;
  else b = `${irr ? `${word}<p>${inl(v.m)}</p>` : `<div class="big ko">${inl(v.m)}</div>${clue(v)}<p class="so">첫 글자는 <b lang="en">${esc(v.w[0])}</b>입니다. 원형으로 입력하세요.</p>`}<form id="wf" class="${irr ? '' : 'one'}">${q.map((x, k) => `<label>${esc(x.l)}<input id="w${k}" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label>`).join('')}<button class="main">확인하기</button></form>`;
  el.innerHTML = `${modes}<p>${i + 1} / ${list.length}${type ? ` (맞힌 단어 ${C.ok}개)` : ''}</p><div class="card">${b}</div>`;
  if (focus) { const f = $('[data-next], #w0, [data-turn]'); f?.focus({ preventScroll: true }); f?.scrollIntoView({ block: 'nearest' }); }
}

async function review() {
  head.innerHTML = `<div class="dayhead"><h1>오답 노트</h1><p>Part 5에서 틀린 문제와 △로 표시한 문제가 여기에 모입니다.</p></div>`;
  const list = open().map(x => ({ x, ns: !ST[x.id] || testing(x.id) ? [] : [...Array(30).keys()].map(i => i + 1).filter(n => isWrong(x.id, n, x.key5) || get(x.id, 'f_' + n)) })).filter(y => y.ns.length);
  if (!list.length) { view.innerHTML = `<div class="w step"><h2>아직 모인 문제가 없습니다</h2><p>Part 5를 풀면 틀린 문제가 자동으로 추가됩니다.</p><a class="btn main" href="#${current().id}-4">Part 5 풀러 가기</a></div>`; return; }
  const Ls = await Promise.all(list.map(y => lesson(y.x.id)));
  if (location.hash !== '#review') return;
  view.innerHTML = `<div class="w step">${list.map((y, i) => { const d = y.x.id; return `<details data-day="${d}" ${i ? '' : 'open'}><summary><b>${nm(d)}. ${esc(y.x.title)}</b> <span>${y.ns.length}문제</span></summary><div class="tools"><button data-again="${d}">틀린 문제 다시 풀기</button></div><div class="read">${y.ns.map(n => quiz(d, 5, Ls[i].q5[n - 1]).replaceAll('id="', `id="${d}`)).join('')}</div></details>`; }).join('')}</div>`;
}

// Break a long explanation into short paragraphs at sentence ends, never inside a tag or a parenthesis.
const airy = html => html.replace(/<p>((?:(?!<\/p>)[\s\S])+)<\/p>/g, (m, t) => {
  if (t.replace(/<[^>]+>/g, '').length < 200) return m;
  const out = ['']; const even = s => (s.match(/<[a-z]/g) || []).length === (s.match(/<\/|<br/g) || []).length && (s.match(/\(/g) || []).length === (s.match(/\)/g) || []).length;
  for (const s of t.trim().split(/(?<=[.?!]) /)) {
    const c = out.at(-1), n = c.replace(/<[^>]+>/g, '').length;
    if (c && even(c) && (n > 110 || /^(첫째|둘째|셋째|넷째|다행히|마지막으로)/.test(s))) out.push(s); else out[out.length - 1] = c ? c + ' ' + s : s;
  }
  return out.map(x => `<p>${x}</p>`).join('');
});
// ---------- step 1: tap a choice (or the word itself when the task is to find the verb) ----------
const word = w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
function diagData(L, i) {
  const q = L[1][0].items[i], a = L[1][0].raw[i], right = a.match(/^\*\*(.+?)\*\*/)?.[1], m = q.match(/\(([^()]+? \/ [^()]+?)\)/), e = a.replace(/^\*\*.+?\*\*(?: —)? ?/, '');
  if (m) { const o = m[1].split(' / ').map(x => x.trim()); return o.includes(right) ? { q: q.replace(m[0], '______'), o, right, e } : null; }
  const w = q.split(' '); return w.filter(x => word(x) === right).length === 1 ? { w, right, e } : null;
}
function diag(d, L, i) {
  const n = i + 1, x = diagData(L, i); if (!x) return item(d, 1, 0, i, L[1][0].items[i], L[1][0].answers[i]);
  const v = get(d, 'a1_' + n), cls = t => !v ? '' : t === x.right ? 'good' : t === v ? 'wrong' : '';
  const b = (t, show, k) => `<button id="d${n}_${k}" data-diag="${n}:${esc(t)}" aria-pressed="${v === t}" ${v ? 'disabled' : ''} class="${cls(t)}">${esc(show)}${cls(t) === 'good' ? ' ✓' : cls(t) === 'wrong' ? ' ✗' : ''}</button>`;
  return `<li id="i1_${n}"><div class="q"><b>${n}.</b><div lang="en" class="${x.w ? 'pickw' : ''}">${x.w ? x.w.map((t, k) => { const c = word(t); return c ? b(c, t, k) : esc(t); }).join(' ') : `<p>${inl(x.q)}</p>`}</div></div><div class="in">${x.o ? `<div class="self" lang="en">${x.o.map((t, k) => b(t, t, k)).join('')}</div>` : ''}${v ? `<div class="ans ${v === x.right ? 'good' : 'wrong'}" role="status"><p class="verdict">${v === x.right ? '정답입니다' : `오답입니다. 정답은 ${esc(x.right)}`}</p>${md(x.e)}</div>` : ''}</div></li>`;
}
function diagTop(d, L) {
  const n = L[1][0].items.length, a = L[1][0].items.map((_, i) => [get(d, 'a1_' + (i + 1)), diagData(L, i)?.right]).filter(x => x[0]);
  return a.length ? `<span><b>${a.filter(x => x[0] === x[1]).length}개 정답</b> / ${a.length}개 풀이 (전체 ${n}문제)</span><button data-diagreset>처음부터 다시</button>` : '<span>답을 누르면 바로 채점되고 해설이 나옵니다.</span>';
}
const FN = {
  1: (d, L) => `${md(L[1][0].pre)}<div class="tools" id="dtop">${diagTop(d, L)}</div><ol class="ex">${L[1][0].items.map((_, i) => diag(d, L, i)).join('')}</ol><div class="notes">${md(L[1][0].note)}</div>`,
  2: (d, L) => { const h = airy(md(L[2]).replace(/<(h[23])>/g, '<$1 data-h>')); return `<details class="tocbox"><summary><b>목차</b></summary><div class="toc"></div></details><div class="tools"><button data-mask aria-pressed="false">해석 가리기</button></div><div class="read" id="theory">${h}</div>`; },
  3: (d, L) => exercise(d, 3, L[3]),
  4: (d, L) => `<div id="p5top">${p5top(d, L)}</div><div class="two"><div id="qs">${L.q5.map(q => quiz(d, 5, q)).join('')}</div><aside>${omr(d, X[d].key5)}</aside></div>`,
  5: (d, L) => L.p6.map((p, i) => `<div id="ps${i}">${passage(d, p)}</div>`).join(''),
  6: (d, L) => exercise(d, 6, L[6]),
  7: (d, L) => exercise(d, 7, L[7]),
  8: (d, L) => `<div class="tools"><button data-vmask aria-pressed="false">뜻 가리기</button><button data-cards>카드로 외우기</button></div><div id="cards"></div><div id="voc"><div class="voc">${L.voc.map(v => wordRow(v)).join('')}</div></div>
<h3>마무리 점검</h3><p>책을 덮고 답할 수 있는지 확인하세요. 막히는 항목은 해당 이론을 다시 읽습니다.</p><div class="chk">${L.chk.map((c, i) => `<label><input type="checkbox" id="c${i}" data-chk="${i}" ${get(d, 'c_' + i) ? 'checked' : ''}><span>${inl(c)}</span></label>`).join('')}</div><div style="margin-top:20px">${md(L.after)}</div>`,
};
function passage(d, p) {
  const all = p.qs.every(q => get(d, 'a6_' + q.n));
  const text = md(p.text).replaceAll(BL, '______').replace(/<b>\((\d)\)<\/b>(?: ______)?/g, (m, n) => { const q = p.qs.find(x => x.n === +n), v = get(d, 'a6_' + n); return v ? `<mark>${inl(q.o[q.a])}</mark>` : `<span class="gap">(${n})</span>`; });
  return `<h3>${esc(p.title)}</h3><div class="pass" lang="en">${text}</div>${p.qs.map(q => quiz(d, 6, q)).join('')}${all ? `<div class="ans">${md('**지문 해석**\n\n' + p.tr)}</div>` : '<p style="color:var(--soft)">네 문제를 모두 풀면 지문 해석이 나옵니다.</p>'}`;
}
function p5top(d, L) {
  const key = X[d].key5, s = score(d, 5, key);
  if (testing(d)) return `<div class="tools"><span id="timer" role="timer"></span><button class="main" data-grade>채점하기</button><span>채점하기 전까지 답을 바꿀 수 있습니다.</span></div>`;
  let r = '';
  if (s.done === 30 || get(d, 'end')) {
    const min = get(d, 'end') ? Math.max(1, Math.round((get(d, 'end') - get(d, 'start')) / 6e4)) : 0;
    r = `<div class="res"><strong>${s.ok} / 30</strong><p>${min ? `실전 모드로 ${min}분 걸렸습니다. ` : ''}유형별로 맞힌 수를 보고 부족한 이론을 다시 읽어 보세요.</p><ul class="weak">${L.types.map(t => { const ok = t.n.filter(n => get(d, 'a5_' + n) === key[n - 1]).length; return `<li><span>${esc(t.t)} (${esc(t.s)})</span><b>${ok}/${t.n.length}</b><div class="bar"><i style="width:${ok / t.n.length * 100}%"></i></div></li>`; }).join('')}</ul></div>`;
  }
  const wrong = [...key].filter((c, i) => isWrong(d, i + 1, key)).length;
  return `${r}<p>답을 고르면 바로 채점됩니다. 시험처럼 풀고 싶으면 실전 모드를 시작하세요. 헷갈린 문제는 △를 눌러 두면 오답 노트에 모입니다.</p><div class="tools"><button class="main" data-start>15분 실전 시작</button>${wrong ? `<button data-again="${d}">틀린 문제 다시 풀기</button>` : ''}${s.done ? '<button data-reset>처음부터 다시</button>' : ''}</div>`;
}
function dayView(d, k, L) {
  const x = X[d];
  head.innerHTML = `<div class="dayhead"><h1>${nm(d)}. ${esc(x.title)}</h1><p>${esc(x.desc)}</p></div>`;
  view.innerHTML = `<nav class="steps" aria-label="학습 단계"><div class="w">${[1, 2, 3, 4, 5, 6, 7, 8].map(i => `<a href="#${d}-${i}" class="${get(d, 'done_' + i) ? 'done' : ''}" ${i === k ? 'aria-current="step"' : ''}>${SHORT[i]}</a>`).join('')}</div></nav><div class="w step"><div class="lead"><h2>${esc(k === 2 ? '핵심 이론과 심화 이론' : L.names[k])}</h2><span>약 ${MIN[k]}분</span></div>${FN[k](d, L)}<div class="end"><button class="main" data-done>${k < 8 ? `완료하고 다음 단계: ${SHORT[k + 1]}` : '오늘 학습 완료'}</button>${get(d, 'done_' + k) ? '<button data-undone>완료 표시 지우기</button>' : ''}</div></div>`;
  if (k === 2) view.querySelector('.toc').innerHTML = [...view.querySelectorAll('[data-h]')].map((h, i) => { h.id = 'h' + i; return `<button class="${h.tagName}" data-jump="h${i}">${esc(h.textContent.replace(/ \(Common.*/, ''))}</button>`; }).join('');
  const nav = view.querySelector('.steps div'), a = nav.querySelector('[aria-current]'); nav.scrollLeft = a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2;
  tick();
}
let goQ = 0, seq = 0;
async function route(scroll = true) {
  if (!LS.length) return;
  const h = location.hash.slice(1), m = h.match(/^((?:basic|adv)-\d\d)(?:-([1-8]))?$/), w = h.match(/^(verbs|irregular)(?:-g(\d))?(?:-(cards|quiz|notes))?$/), my = ++seq, sec = w ? '#words' : '#' + (h.split('-')[0] || 'home');
  document.querySelectorAll('.top nav a').forEach(a => a.getAttribute('href') === sec ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  cur = null; C = null;
  try {
    if (m && X[m[1]]?.key5) {
      const d = m[1], k = +(m[2] || nextStep(d)), L = await lesson(d);
      if (my !== seq) return; cur = { d, k, L }; dayView(d, k, L);
    } else if (w) {
      const L = await lesson(w[1]); if (my !== seq) return; const g = +w[2] <= L.cats.length ? +w[2] : 0; cur = { d: w[1], k: w[3] || '', L }; deckView(w[1], w[3] || '', L, g);
    } else if (h === 'review') await review(); else if (h === 'words') await wordsHome(); else if (h === 'basic' || h === 'adv') course(h); else home();
  } catch (e) { if (my === seq) view.innerHTML = '<div class="w step"><h2>레슨을 불러오지 못했습니다</h2><p>인터넷 연결을 확인하고 다시 시도해 주세요.</p><button data-retry>다시 시도</button></div>'; console.error(e); return; }
  if (goQ && cur?.k === 4) { const n = goQ; goQ = 0; $('#q5_' + n)?.scrollIntoView(); } else if (scroll) { goQ = 0; scrollTo(0, 0); }
}
function tick() {
  const t = $('#timer'); if (!t || !cur) return;
  const s = Math.floor((Date.now() - get(cur.d, 'start')) / 1000), r = 900 - s, a = Math.abs(r);
  t.textContent = `${r < 0 ? '시간 초과 ' : '남은 시간 '}${Math.floor(a / 60)}:${pad(a % 60)}`;
}
setInterval(tick, 1000);
function refresh5() { const { d, L } = cur; $('#p5top').innerHTML = p5top(d, L); $('#omr').outerHTML = omr(d, X[d].key5); tick(); }
const swap = (sel, html, focus) => { const el = $(sel); el.outerHTML = html; if (focus) $(focus)?.focus({ preventScroll: true }); };
// A destructive button asks for a second tap instead of a dialog.
function sure(b) { if (b.dataset.sure) return true; const t = b.textContent; b.dataset.sure = 1; b.textContent = '한 번 더 누르면 기록이 지워집니다'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = t; } }, 4000); return false; }
const clear5 = d => { for (let n = 1; n <= 30; n++) if (get(d, 'a5_' + n)) put(d, 'a5_' + n, null); put(d, 'start', null); put(d, 'end', null); };

// ---------- events ----------
document.addEventListener('click', e => {
  const mk = e.target.closest('.hide blockquote, .mask .m'); if (mk) { mk.classList.toggle('show'); return; }
  const go = e.target.closest('[data-go]');
  if (go) { goQ = +go.dataset.go; if (cur?.k === 4) { e.preventDefault(); $('#q5_' + goQ).scrollIntoView(); goQ = 0; } return; }
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if ('retry' in s) return void (LS.length ? route() : boot());
  if (s.again) {
    const d = s.again, key = X[d].key5, w = [...Array(30).keys()].map(i => i + 1).filter(n => isWrong(d, n, key));
    put(d, 'start', null); put(d, 'end', null); w.forEach(n => put(d, 'a5_' + n, null));
    goQ = w[0] || 1; if (cur?.k === 4) route(false); else location.hash = d + '-4'; return;
  }
  if (s.flag) {
    const d = cur?.d ?? b.closest('[data-day]').dataset.day; put(d, 'f_' + s.flag, get(d, 'f_' + s.flag) ? null : 1);
    const on = !!get(d, 'f_' + s.flag); b.textContent = on ? '▲' : '△'; b.setAttribute('aria-pressed', on); return;
  }
  if (!cur) return; const { d, k, L } = cur;
  if (s.diag) {
    const i = s.diag.indexOf(':'), n = +s.diag.slice(0, i); put(d, 'a1_' + n, s.diag.slice(i + 1));
    swap('#i1_' + n, diag(d, L, n - 1)); $('#dtop').innerHTML = diagTop(d, L);
  } else if ('diagreset' in s) { if (sure(b)) { L[1][0].items.forEach((_, i) => { if (get(d, 'a1_' + (i + 1))) put(d, 'a1_' + (i + 1), null); }); route(false); } }
  else if (s.pick) {
    const [p, n, c] = s.pick.split('_'); const id = `a${p}_${n}`;
    put(d, id, testing(d) && p === '5' && get(d, id) === c ? null : c);
    if (p === '5') { swap('#q5_' + n, quiz(d, 5, L.q5[n - 1]), `#o5_${n}${c}`); refresh5(); }
    else { const i = L.p6.findIndex(x => x.qs.some(q => q.n === +n)); $('#ps' + i).innerHTML = passage(d, L.p6[i]); }
  } else if (s.rev || s.self) {
    const id = s.rev || s.self.split(':')[0], [st, gi, i] = id.split('_').map(Number);
    if (s.rev) put(d, 'r' + id, get(d, 'r' + id) ? null : 1); else { const v = s.self.split(':')[1]; put(d, 'g' + id, get(d, 'g' + id) === v ? null : v); }
    const g = L[st][gi]; swap('#i' + id, item(d, st, gi, i - 1, g.items[i - 1], g.answers[i - 1]), s.self ? `[data-self="${s.self}"]` : `[data-rev="${id}"]`);
  } else if (s.jump) $('#' + s.jump).scrollIntoView();
  else if ('turn' in s) { C.back = true; card(); }
  else if ('next' in s) { C.i++; C.back = false; C.typed = null; card(); }
  else if (s.mode) { MODE = s.mode; try { localStorage.setItem('grammar-card-mode', MODE); } catch {} C.back = false; C.typed = null; card(); }
  else if ('cards' in s) startCards(d, C ? C.all : L.voc);
  else if (s.pair) { const i = s.pair.indexOf(':'), n = +s.pair.slice(0, i); put(d, 'p_' + n, s.pair.slice(i + 1)); swap('#p' + n, pair(d, L.quiz.q[n - 1], L.quiz.a[n - 1], n)); }
  else if ('clearpairs' in s) { if (sure(b)) { L.quiz.q.forEach((q, i) => put(d, 'p_' + (i + 1), null)); route(); } }
  else if ('mask' in s || 'vmask' in s) {
    const el = $('mask' in s ? '#theory' : '#voc'), c = 'mask' in s ? 'hide' : 'mask', on = el.classList.toggle(c);
    b.setAttribute('aria-pressed', on); el.querySelectorAll('.show').forEach(x => x.classList.remove('show'));
  }
  else if ('start' in s) { if (score(d, 5, X[d].key5).done && !sure(b)) return; clear5(d); put(d, 'start', Date.now()); route(false); }
  else if ('grade' in s) { put(d, 'end', Date.now()); route(); }
  else if ('reset' in s) { if (sure(b)) { clear5(d); route(false); } }
  else if ('undone' in s) { put(d, 'done_' + k, null); route(false); }
  else if ('done' in s) { put(d, 'done_' + k, 1); location.hash = k < 8 ? `${d}-${k + 1}` : d.split('-')[0]; }
});
document.addEventListener('input', e => { if (cur && 'text' in e.target.dataset) put(cur.d, e.target.id, e.target.value); });
document.addEventListener('change', e => { if (e.target.id === 'cat') { location.hash = e.target.value + (cur.k && '-' + cur.k); return; } if (cur && e.target.dataset.chk) put(cur.d, 'c_' + e.target.dataset.chk, e.target.checked ? 1 : null); });
document.addEventListener('submit', e => { if (e.target.id === 'wf') { e.preventDefault(); const q = asks(C.d, C.list[C.i]); C.typed = q.map((_, k) => $('#w' + k).value); if (q.every((x, k) => right(x, C.typed[k]))) C.ok++; C.back = true; card(); } });
document.addEventListener('input', e => {
  if (e.target.id !== 'find') return; const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll('#voc .grp').forEach(g => { let n = 0; g.querySelectorAll('[data-s]').forEach(r => { r.hidden = !r.dataset.s.includes(q); n += !r.hidden; }); g.hidden = !n; });
});
addEventListener('hashchange', () => route());

async function boot() {
  try { LS = await fetch('data/lessons.json').then(r => { if (!r.ok) throw r.status; return r.json(); }); X = Object.fromEntries(LS.map(x => [x.id, x])); route(); connect().catch(() => say('이 브라우저에만 저장됨')); }
  catch (e) { console.error(e); view.innerHTML = '<div class="w step"><h2>레슨 목록을 불러오지 못했습니다</h2><button data-retry>다시 시도</button></div>'; }
}
boot();
}
