const $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const btn = (text, cls, fn) => { const b = el('button', cls, text); b.type = 'button'; if (fn) b.onclick = fn; return b; };
let db, cur = null, hold = null, on = null, S = [], filter = { type: '', author: '' }, scope = '', page = 'home', ctab = 'text', chords = false, presenting = false, second = false;
const save = () => api.save(db).catch(e => say('Could not save: ' + e.message)), say = m => $('msg').textContent = m;
const song = id => db.songs.find(s => s.id === id), note = id => db.notes.find(n => n.id === id), item = id => song(id) || note(id);
const label = s => (s.number ? s.number + '. ' : '') + s.title;
// Nepali title on top, English underneath.
function titles(s, prefix = s.number ? s.number + '. ' : '') {
  const { ne, en } = s.kind ? { ne: '', en: s.title } : Core.names(s), out = [el('span', 'nm', prefix + (ne || en))];
  if (ne && en && ne !== en) out.push(el('small', '', en));
  return out;
}
const sectionName = () => filter.author || CATS.find(c => c[0] === filter.type)?.[1] || 'All songs';
const CATS = [['bhajan', 'Bhajan', 'भ', '#5b3a12'], ['church', 'Church Aradhana', 'आ', '#5a1f4a'], ['chorus', 'Chorus', 'को', '#123f5b'], ['kids', 'Kids', 'बा', '#1d5236'], ['songs', 'Songs', 'गी', '#47235a'], ['english', 'English', 'En', '#5b1f2a']];
// Devanagari fonts that come with each system.
const FONTS = navigator.platform.startsWith('Win') ? [['Nirmala UI', 'Nirmala'], ['Mangal', 'Mangal'], ['Kokila', 'Kokila'], ['Aparajita', 'Aparajita']]
  : [['Kohinoor Devanagari', 'Kohinoor'], ['Devanagari Sangam MN', 'Sangam'], ['Devanagari MT', 'Devanagari MT'], ['ITF Devanagari', 'ITF']];
const BASE = { lang: 'ne-en', ne: 64, en: 36, color: '#ffffff', sub: '#ffd98a', font: FONTS[0][0], bold: true, shadow: true, align: 'center', spacing: 1.4,
  bg: '#14305c', bg2: '#071229', gradient: true, image: '', dark: 45, width: 100, valign: 'middle', offset: 0, ref: true, fade: true };
const PRESETS = [['Deep blue', {}], ['Classic black', { bg: '#000000', gradient: false }], ['Maroon', { bg: '#4a1220', bg2: '#1c060c', color: '#fff6ea', sub: '#ffc97a' }],
  ['Forest', { bg: '#154030', bg2: '#06180f' }], ['Light room', { bg: '#f7f3e8', gradient: false, color: '#17211d', sub: '#8a5a00', shadow: false }]];

// ---------- songs and slides
const plain = l => Core.stripChords(l).replace(/ +/g, ' ').trim();
function parts(s) {
  const P = !s ? [] : s.kind ? Core.plainSlides(s.text, db.opt.max, s.title) : Core.slides(s.text, db.opt.max);
  const T = s?.translit ? Core.slides(s.translit, db.opt.max) : [];   // use the song's own romanization only when it lines up
  if (T.length === P.length && P.every((x, i) => x.lines.length === T[i].lines.length)) P.forEach((x, i) => x.roman = T[i].lines);
  return P;
}
const linesOf = x => x.lines.map((l, i) => { const t = plain(l); return { text: t, roman: /[\u0900-\u097F]/.test(t) ? (x.roman ? plain(x.roman[i]) : Core.romanize(t)) : '' }; }).filter(l => l.text);
const slideData = (s, x) => ({ theme: db.opt.theme, ref: s.kind ? s.title : db.opt.theme.ref ? label(s) : '', lines: linesOf(x) });
function liveData() { const s = on && item(on.id), x = s && parts(s)[on.i]; return x ? slideData(s, x) : null; }

// ---------- presenting
function send(fade) {
  const d = liveData(), id = hold || (d ? null : db.opt.screen); blankButton();
  api.slide(id ? { ...screenData(id), fade: fade && db.opt.theme.fade } : { ...d, fade: fade && db.opt.theme.fade });
  preview(fade);
}
function scaleStage(frame) { frame.firstElementChild.style.transform = `scale(${frame.clientWidth / 1280})`; }
function preview(fade) {
  if ($('pres').hidden) return;
  const live = liveData(), s = item(cur), d = hold ? screenData(hold) : live ? { ...live, fade: fade && db.opt.theme.fade } : s && S[0] ? slideData(s, S[0]) : { theme: db.opt.theme, ref: '', lines: [{ text: 'यो नमुना पाठ हो', roman: 'yo namuna paath ho' }] };
  scaleStage($('pvf')); Stage.draw($('pv'), d);
  const x = on && parts(item(on.id) || null)[on.i];
  $('state').textContent = hold ? '● ' + screenName(hold) : x ? `● ${presenting ? 'Live' : 'Selected'} · ${x.label}` : 'Preview';
  $('state').classList.toggle('on', !!x && presenting); $('pvf').classList.toggle('live', !!x && presenting);
}
function go(i) {
  if (i < 0 || !S.length) return;
  if (i >= S.length) { const n = db.set[db.set.indexOf(cur) + 1]; if (db.set.includes(cur) && n) { open(n); return go(0); } return; }
  if (song(cur) && db.recent[0] !== cur) { db.recent = [cur, ...db.recent.filter(x => x !== cur)].slice(0, 8); save(); }
  on = { id: cur, i }; hold = null; markLive(); send(true);
}
const markLive = () => [...$('slides').children].forEach((b, i) => { const l = on?.id === cur && on.i === i; b.classList.toggle('live', l); if (l) b.scrollIntoView({ block: 'nearest' }); });
function key(k) {
  const live = on?.id === cur ? on.i : -1;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) go(live + 1);
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) go(live - 1);
  else if (/^[1-9]$/.test(k)) go(S.findIndex(x => x.first && x.kind === 'verse' && x.label.match(/^Verse (\d+)/)?.[1] === k));
  else if (/^c$/i.test(k)) go(S.findIndex(x => x.first && x.kind === 'chorus'));
  else if (/^b$/i.test(k) || k === '.') { hold = hold ? null : db.opt.screen; send(); } else return false; return true;
}
addEventListener('keydown', e => { if (e.target.matches('input,textarea,select') || document.querySelector('dialog[open]') || $('pres').hidden || e.metaKey || e.ctrlKey || e.altKey) return; if (e.target.matches('button') && e.key === ' ') e.preventDefault(); if (key(e.key)) e.preventDefault(); });

// ---------- views
let homeTop = 0;
function show(present) {
  if (present && !$('home').hidden) homeTop = $('hm').scrollTop;
  $('home').hidden = present; $('pres').hidden = !present;
  if (present) { $('back').textContent = '← ' + (page === 'section' ? sectionName() : 'Home'); drawList(); drawSet(); drawSlides(); drawControls(); $('songs').querySelector('.row.on')?.scrollIntoView({ block: 'nearest' }); }
  else { drawHome(); $('hm').scrollTop = homeTop; }
}
function open(id) { cur = id; const wasHome = $('pres').hidden; if (wasHome) show(true); else { drawList(); drawSet(); drawSlides(); } $('slides').scrollTop = 0; }
// A section opens as a list of titles; no song is opened until one is clicked.
function browse(f) { filter = { type: '', author: '', ...f }; page = 'section'; $('q').value = ''; $('hq').value = ''; homeTop = 0; show(false); }
// The presenting screen on its own, for "Present", "Customise" and the default screens.
function stage() { filter = { type: '', author: '' }; if (!cur || !item(cur)) cur = pool()[0]?.id; show(true); }
const num = s => parseInt(s.number, 10) || 1e9;
const pool = () => db.songs.filter(s => (!filter.type || s.type === filter.type) && (!filter.author || s.author === filter.author)).sort((a, b) => num(a) - num(b));
function row(s, fn, extra = [], prefix) { const r = el('div', 'row' + (s.id === cur ? ' on' : '')), b = btn(null, '', fn); b.append(...titles(s, prefix)); if (s.author) b.append(el('small', '', s.author)); r.append(b, ...extra); return r; }
function drawList() {
  const q = $('q').value, L = Core.search(q ? db.songs : pool(), q), box = $('songs'); box.replaceChildren();
  $('lhead').textContent = q ? 'Search results' : sectionName();
  if (q) box.append(btn('Search online ↗', 'gold online', () => searchOnline(q)));
  if (!L.length) box.append(el('div', 'e', 'No songs match.'));
  for (const s of L.slice(0, 300)) box.append(row(s, () => open(s.id)));
  if (L.length > 300) box.append(el('div', 'e', `${L.length - 300} more. Type to narrow the list.`));
}
function drawSet() {
  const box = $('set'); box.replaceChildren(); if (!db.set.length) box.append(el('div', 'e', 'Add songs in the order you will sing them.'));
  db.set.forEach((id, i) => { const s = item(id); if (!s) return;
    const u = btn('↑', 'm', () => { if (i) { db.set.splice(i - 1, 0, db.set.splice(i, 1)[0]); save(); drawSet(); } }), x = btn('×', 'm', () => { db.set.splice(i, 1); save(); drawSet(); });
    u.setAttribute('aria-label', 'Move up'); x.setAttribute('aria-label', 'Remove'); const r = el('div', 'row' + (id === cur ? ' on' : '')); const t = btn(null, '', () => open(id)); t.append(...titles(s, '')); r.append(t, u, x); box.append(r); });
}
function lineEl(line, by) {
  const p = el('p', /\[[A-G]/.test(line) ? 'ch' : ''); let at = 0;
  for (const m of line.matchAll(Core.CHORD)) { p.append(line.slice(at, m.index)); const c = el('span', 'c'); c.dataset.c = Core.transpose(m[1], by); p.append(c); at = m.index + m[0].length; }
  p.append(line.slice(at)); return p;
}
function drawSlides() {
  const s = item(cur), box = $('slides'), top = box.scrollTop; box.replaceChildren(); S = parts(s); $('title').replaceChildren(...(s ? titles(s, '') : ['Choose a song']));
  const by = s?.transpose || 0; $('edit').hidden = !s || !!s.kind; $('toSet').hidden = !s; $('tr').textContent = (by > 0 ? '+' : '') + by; $('trbox').hidden = !chords; $('chd').classList.toggle('on', chords);
  S.forEach((x, i) => {
    const b = btn(null, 's', () => go(i)), lab = el('span', 'lab'); lab.append(el('b', '', i + 1), x.label); b.append(lab); box.append(b);
    if (chords) { const c = el('span', 'chords'); x.lines.forEach(l => c.append(lineEl(l, by))); b.append(c); }
    else { const f = el('span', 'frame'), c = el('div', 'stage canvas'); f.append(c); b.append(f); scaleStage(f); Stage.draw(c, slideData(s, x)); }
  });
  box.scrollTop = top; markLive(); preview();
}

// ---------- home
function drawHome() {
  [...$('nav').querySelectorAll('[data-go]')].forEach(b => b.classList.toggle('on', b.dataset.go === (page === 'section' ? filter.type : page)));
  [...$('chips').children].forEach(b => b.classList.toggle('on', b.dataset.f === scope));
  const inSection = page === 'section', scopeSongs = inSection ? pool() : db.songs;
  document.querySelector('#hm h1').textContent = inSection ? sectionName() : 'What are we singing today?';
  $('hq').placeholder = inSection ? `Search in ${sectionName()} (Nepali or English)` : 'Search by title, number, artist or any line';
  const q = $('hq').value.trim(), found = $('found'), panel = $('panel'); found.hidden = !q; panel.hidden = !!q; found.replaceChildren(); panel.replaceChildren();
  if (q) {
    const k = Core.key(q), L = !scope ? Core.search(scopeSongs, q) : scopeSongs.filter(s => scope === 'number' ? String(s.number).startsWith(q) : Core.key(scope === 'text' ? s.text + '\n' + (s.translit || '') : scope === 'title' ? [s.title, Core.names(s).ne, Core.names(s).en].join(' / ') : s[scope]).includes(k));
    if (!L.length) found.append(el('div', 'e', 'No songs match.'));
    for (const s of L.slice(0, 100)) found.append(row(s, () => { if (!inSection) filter = { type: '', author: '' }; $('q').value = ''; open(s.id); }));
    if (L.length > 100) found.append(el('div', 'e', `${L.length - 100} more. Type more to narrow the list.`));
    found.prepend(btn(`Search online for “${q}” ↗`, 'gold online', () => searchOnline(q)));
  } else if (inSection) {
    const list = pool(), grid = el('div', 'titles');
    for (const s of list) { const c = btn(null, 'tcard', () => open(s.id)); c.append(...titles(s)); grid.append(c); }
    panel.append(el('h4', '', `${list.length.toLocaleString()} songs`), list.length ? grid : el('div', 'e', 'No songs here yet.'));
  } else if (page === 'lists') drawLists(panel);
  else {
    const by = new Map(); for (const s of db.songs) if (s.author && !/translated|unknown/i.test(s.author)) by.set(s.author, (by.get(s.author) || 0) + 1);
    const arts = [...by].sort((a, b) => b[1] - a[1]), all = page === 'artists';
    if (!all) {
      const cats = el('div', 'cats');
      for (const [type, name, glyph, col] of CATS) { const c = btn(null, 'cat', () => browse({ type })); c.style.background = `linear-gradient(150deg,${col},#161c21)`; c.append(el('i', '', glyph), el('b', '', name), el('span', '', db.songs.filter(s => s.type === type).length.toLocaleString() + ' songs')); cats.append(c); }
      panel.append(el('h4', '', 'Browse'), cats);
    }
    const head = el('div', 'head'), grid = el('div', 'arts'); head.append(el('h4', '', 'Artists'), btn(all ? '← Home' : `See all ${arts.length} →`, 'plain', () => { page = all ? 'home' : 'artists'; drawHome(); }));
    for (const [name, n] of all ? [...arts].sort((a, b) => a[0].localeCompare(b[0])) : arts.slice(0, 10)) { const a = btn(null, 'art', () => browse({ author: name })), t = el('span'); t.append(el('b', '', name), el('small', '', `${n} ${n > 1 ? 'songs' : 'song'}`)); a.append(el('u', '', name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()), t); grid.append(a); }
    panel.append(head, grid);
  }
  const hset = $('hset'); hset.replaceChildren(); const items = db.set.map(item).filter(Boolean);
  if (!items.length) hset.append(el('div', 'e', 'Nothing added yet.'));
  items.forEach((s, i) => { const r = row(s, () => open(s.id), [], `${i + 1}. `); r.querySelectorAll('small').forEach((x, n) => n && x.remove()); hset.append(r); });
  const rec = $('recent'); rec.replaceChildren(); const r = db.recent.map(song).filter(Boolean).slice(0, 5);
  if (!r.length) rec.append(el('div', 'e', 'Songs you present show up here.'));
  r.forEach(s => rec.append(row({ ...s, author: '' }, () => open(s.id))));
  $('count').textContent = `${db.songs.length.toLocaleString()} songs, ready offline`;
}
function drawLists(panel) {
  panel.append(el('h4', '', 'Saved service lists'));
  if (!db.lists.length) panel.append(el('div', 'e', 'No saved lists yet. Add songs to today\'s service, then press Save list on the presenting screen.'));
  db.lists.forEach((l, i) => { const r = el('div', 'row'), b = btn(l.name, '', () => { db.set = l.ids.filter(item); save(); drawHome(); say(`Opened “${l.name}”.`); }); b.append(el('small', '', `${l.ids.length} items`));
    r.append(b, btn('Delete', 'm', () => { if (confirm(`Delete the saved list “${l.name}”?`)) { db.lists.splice(i, 1); save(); drawHome(); } })); panel.append(r); });
}

// ---------- songs from the web: search in the browser, copy, come back
let pending = null;
async function searchOnline(q) {
  if (!navigator.onLine) return say('You are offline. Connect to the internet to search online.');
  pending = { q, before: await api.readClipboard() };
  try { await api.webSearch(q); $('paste').hidden = false; say('Select the lyrics in your browser, copy them, then come back here.'); }
  catch { pending = null; say('Could not open the web browser.'); }
}
async function pasteLyrics(asked) {
  if (!pending || document.querySelector('dialog[open]')) return;
  const text = (await api.readClipboard()).replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
  const fresh = text && text !== pending.before.trim() && text.split('\n').filter(l => l.trim()).length > 1;
  if (!fresh) { if (asked) say('Copy the lyrics in your browser first, then press this again.'); return; }
  const { q } = pending; pending = null; $('paste').hidden = true;
  edit(null); $('fT').value = q.replace(/\b\w/g, c => c.toUpperCase()); $('fX').value = text; say('Check the words, then press Save song.');
}
addEventListener('focus', () => pasteLyrics(false));
$('paste').onclick = () => pasteLyrics(true);

// ---------- customise
let frame = 0;
function themed(redrawControls) { save(); if (redrawControls) drawControls(); cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { drawSlides(); send(); }); }
function drawControls() {
  const box = $('ctl'), t = db.opt.theme; box.replaceChildren(); [...$('ctabs').children].forEach(b => b.classList.toggle('on', b.dataset.c === ctab));
  const opt = (name, ...kids) => { const r = el('div', 'opt'); r.append(el('span', '', name), ...kids); box.append(r); return r; };
  const seg = (name, values, value, set) => { const g = el('div', 'seg'); for (const [v, text] of values) g.append(btn(text, v === value ? 'on' : '', () => { set(v); themed(true); })); opt(name, g); };
  const range = (name, k, min, max, step = 1, unit = '') => { const i = el('input'), v = el('em', '', t[k] + unit); Object.assign(i, { type: 'range', min, max, step }); i.value = t[k]; i.setAttribute('aria-label', name);
    i.oninput = () => { t[k] = +i.value; v.textContent = t[k] + unit; themed(); }; i.onchange = () => i.blur(); opt(name, i, v); };
  const colour = k => { const i = el('input'); i.type = 'color'; i.value = t[k]; i.setAttribute('aria-label', k); i.oninput = () => { t[k] = i.value; themed(); }; return i; };
  const onoff = (name, k) => seg(name, [[true, 'On'], [false, 'Off']], !!t[k], v => t[k] = v);
  if (ctab === 'text') {
    seg('Language', [['ne-en', 'Nepali top'], ['en-ne', 'English top'], ['ne', 'Nepali'], ['en', 'English']], t.lang, v => t.lang = v);
    range('Nepali size', 'ne', 24, 120); range('English size', 'en', 16, 100);
    seg('Lines per slide', [1, 2, 3, 4, 5, 6].map(n => [n, String(n)]), db.opt.max, v => { db.opt.max = v; on = null; });
    const f = el('select'); f.setAttribute('aria-label', 'Font'); for (const [v, n] of FONTS) f.append(new Option(n, v)); f.value = FONTS.some(x => x[0] === t.font) ? t.font : FONTS[0][0]; f.onchange = () => { t.font = f.value; f.blur(); themed(); }; opt('Font', f);
    onoff('Bold', 'bold'); onoff('Shadow', 'shadow');
    seg('Alignment', [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']], t.align, v => t.align = v);
    range('Line spacing', 'spacing', 1.1, 2, .05);
    opt('Colours', el('b', '', 'Nepali'), colour('color'), el('b', '', 'English'), colour('sub'));
  } else if (ctab === 'back') {
    opt('Colour', colour('bg'), ...(t.gradient ? [el('b', '', 'to'), colour('bg2')] : [])); onoff('Gradient', 'gradient');
    opt('Picture', btn('Choose…', '', async () => { const d = await api.pickImage(); if (d) { t.image = d; themed(true); } }), ...(t.image ? [btn('Remove', '', () => { t.image = ''; themed(true); })] : []));
    if (t.image) range('Darken', 'dark', 0, 85, 5, '%');
  } else if (ctab === 'layout') {
    seg('Position', [['top', 'Top'], ['middle', 'Middle'], ['bottom', 'Bottom']], t.valign, v => t.valign = v);
    range('Move up/down', 'offset', -20, 20, 1, '%'); range('Text width', 'width', 40, 100, 5, '%');
    onoff('Song title', 'ref'); onoff('Fade', 'fade');
  } else {
    const list = (title, items, del) => { box.append(el('h4', '', title)); items.forEach(([name, th], i) => { const r = el('div', 'row'); r.append(btn(name, '', () => { db.opt.theme = { ...BASE, ...th }; themed(true); say(`Theme “${name}” applied.`); })); if (del) r.append(btn('Delete', 'm', () => { if (confirm(`Delete the theme “${name}”?`)) { db.themes.splice(i, 1); themed(true); } })); box.append(r); }); };
    list('Built in', PRESETS); if (db.themes.length) list('My themes', db.themes.map(x => [x.name, x.theme]), true);
    const n = el('input'); n.type = 'text'; n.placeholder = 'Name this theme'; n.setAttribute('aria-label', 'Theme name');
    const keep = () => { const name = n.value.trim(); if (!name) return say('Type a name for the theme first.'); db.themes = [{ name, theme: { ...db.opt.theme } }, ...db.themes.filter(x => x.name !== name)]; themed(true); say(`Saved theme “${name}”.`); };
    n.onkeydown = e => { if (e.key === 'Enter') keep(); }; opt('Save as', n, btn('Save', 'gold', keep));
  }
}
$('ctabs').onclick = e => { if (e.target.dataset.c) { ctab = e.target.dataset.c; drawControls(); } };
$('reset').onclick = () => { db.opt.theme = { ...BASE }; db.opt.max = 4; on = null; themed(true); say('Back to the default look.'); };

// ---------- buttons
$('logo').onclick = () => { page = 'home'; homeTop = 0; $('hq').value = ''; show(false); };
$('back').onclick = () => { if (page !== 'section') page = 'home'; $('hq').value = ''; show(false); };
$('nav').onclick = e => { const g = e.target.dataset.go; if (!g) return; $('hq').value = '';
  if (CATS.some(c => c[0] === g)) return browse({ type: g });
  if (g === 'custom') return stage();
  page = g; drawHome(); $('hm').scrollTop = 0; };
$('chips').onclick = e => { if (e.target.dataset.f !== undefined) { scope = e.target.dataset.f; drawHome(); } };
$('hq').oninput = drawHome; $('q').oninput = drawList;
$('start').onclick = () => { const first = db.set.find(item); if (first) { cur = first; show(true); } else stage(); if (!presenting) api.toggleOutput($('screen').value); };
$('chd').onclick = () => { chords = !chords; drawSlides(); };
const tr = d => { const s = song(cur); if (!s) return; s.transpose = ((s.transpose || 0) + d) % 12; save(); drawSlides(); }; $('dn').onclick = () => tr(-1); $('up').onclick = () => tr(1);
$('next').onclick = () => key('ArrowRight'); $('prev').onclick = () => key('ArrowLeft');
$('toSet').onclick = () => { if (cur && !db.set.includes(cur)) { db.set.push(cur); save(); drawSet(); say('Added to today\'s service.'); } };
$('clr').onclick = () => { db.set = []; save(); drawSet(); };
let editing = null;
function edit(s) { editing = s; $('fT').value = s?.title || ''; $('fA').value = s?.author || ''; $('fN').value = s?.number || ''; $('fR').value = s?.rights || ''; $('fX').value = s?.text || ''; $('del').hidden = !s; $('dlg').returnValue = ''; $('dlg').showModal(); }
$('dlg').onclose = () => { if ($('dlg').returnValue !== 'ok') return; const s = editing || { id: crypto.randomUUID(), type: /[\u0900-\u097F]/.test($('fX').value) ? 'songs' : 'english' }, before = s.text;
  Object.assign(s, { title: $('fT').value.trim(), author: $('fA').value.trim(), number: $('fN').value.trim(), rights: $('fR').value.trim(), text: $('fX').value }); if (s.text !== before) delete s.translit; if (!editing) db.songs.push(s); save(); filter = { type: '', author: '' }; open(s.id); send(); say('Song saved.'); };
$('del').onclick = () => { const s = editing; if (!confirm(`Delete “${s.title}”? This cannot be undone.`)) return; db.songs = db.songs.filter(x => x !== s); (db.removed ||= []).push(s.id); db.set = db.set.filter(i => i !== s.id); db.recent = db.recent.filter(i => i !== s.id); if (on?.id === s.id) on = null; $('dlg').close('no'); save(); cur = null; show(true); send(); };
$('add').onclick = () => edit(null); $('edit').onclick = () => song(cur) && edit(song(cur));
const refresh = () => show(!$('pres').hidden);
$('imp').onclick = async () => { const { songs, errors } = await api.importSongs(); const have = new Set(db.songs.map(s => s.title + '\n' + s.text)); let n = 0;
  for (const s of songs) if (!have.has(s.title + '\n' + s.text)) { have.add(s.title + '\n' + s.text); db.songs.push({ id: crypto.randomUUID(), ...s }); n++; }
  if (songs.length || errors.length) { save(); refresh(); say(`${n} songs imported, ${songs.length - n} duplicates skipped.` + (errors.length ? ' Could not read ' + errors.join('; ') : '')); } };
$('get').onclick = async () => { $('get').disabled = true; say('Getting songs…');
  try { const found = Core.addNew(db.songs, await api.fetchSongs(), db.removed); db.songs.push(...found); if (found.length) { save(); refresh(); } say(found.length ? `${found.length} new songs added.` : 'You already have all the songs.'); }
  catch { say('Could not get songs. Check the internet connection and try again. Your saved songs still work.'); }
  $('get').disabled = false; };
$('abt').onclick = () => $('about').showModal();
$('exp').onclick = async () => { if (await api.exportSongs(db.songs)) say('Backup saved.'); };
// announcements and Bible verses
let kind = 'ann';
const addNote = k => { kind = k; const v = k === 'verse'; $('nHead').textContent = v ? 'Bible verse' : 'Announcement'; $('nLab').textContent = v ? 'Reference, for example यूहन्ना ३:१६ (NNRV)' : 'Heading';
  $('nBodyLab').textContent = v ? 'Verse text (paste it here; a blank line starts a new slide)' : 'Message (a blank line starts a new slide)'; $('nT').value = $('nX').value = ''; $('note').returnValue = ''; $('note').showModal(); };
$('ann').onclick = () => addNote('ann'); $('verse').onclick = () => addNote('verse');
$('note').onclose = () => { if ($('note').returnValue !== 'ok') return; const n = { id: 'm' + crypto.randomUUID(), kind, title: $('nT').value.trim(), text: $('nX').value }; db.notes.push(n); db.set.push(n.id); save(); open(n.id); };
$('keep').onclick = () => { if (!db.set.length) return say('Add something to the service list first.'); $('lN').value = new Date().toLocaleDateString('en-CA') + ' service'; $('name').returnValue = ''; $('name').showModal(); };
$('name').onclose = () => { if ($('name').returnValue !== 'ok') return; const name = $('lN').value.trim(); db.lists = [{ name, ids: [...db.set] }, ...db.lists.filter(l => l.name !== name)]; save(); say(`Saved “${name}”.`); };
$('ppt').onclick = async () => { const ids = db.set.length ? db.set : cur ? [cur] : []; if (!ids.length) return say('Add songs to the service list first.');
  const slides = ids.flatMap(id => { const s = item(id); return s ? parts(s).map(p => slideData(s, p)).map(({ ref, lines }) => ({ ref, lines })) : []; });
  try { if (await api.exportPptx({ slides, theme: db.opt.theme })) say('PowerPoint saved.'); } catch { say('Could not save the PowerPoint. Close it if it is open, then try again.'); } };
// projector
async function drawScreens() { const d = await api.displays(), s = $('screen'), v = s.value; s.replaceChildren(new Option('Screen: automatic', ''), ...d.map(x => new Option(x.name, x.id))); s.value = v; s.hidden = d.length < 2; }
$('screen').onfocus = drawScreens;
$('proj').onclick = () => { if (!presenting && $('pres').hidden) { const first = db.set.find(item); if (first) { cur = first; show(true); } else stage(); } api.toggleOutput($('screen').value); };
api.onKey(key); api.onOutput((live, ext) => { presenting = live; second = ext; $('proj').classList.toggle('on', live); $('proj').textContent = live ? '■ Stop presenting' : '▶ Present'; if (live) say(ext ? 'Showing on the projector screen.' : 'No second screen found. Plug in the projector and set the computer to Extend, not Duplicate or Mirror.'); else say('Stopped presenting.'); drawScreens(); if (live) send(); else preview(); });
addEventListener('resize', () => { if (!$('pres').hidden) { document.querySelectorAll('#slides .frame').forEach(scaleStage); preview(); } });
api.load().then(d => {
  db = d; db.notes ||= []; db.lists ||= []; db.themes ||= []; db.recent ||= []; db.opt = { max: 4, screen: 'black', ...db.opt }; db.screens ||= seedScreens();
  const upgrade = t => { if (!t || t.font) return { ...BASE, ...t }; const { bg, color, sub, image, lang } = t, old = JSON.parse(JSON.stringify({ color, sub, image, lang }));   // theme saved by an earlier version
    return { ...BASE, ...old, ...(bg && bg !== '#000000' ? { bg, gradient: false } : {}) }; };
  db.opt.theme = upgrade(db.opt.theme); if (db.opt.roman === false) db.opt.theme.lang = 'ne'; delete db.opt.roman; db.themes.forEach(x => x.theme = upgrade(x.theme));
  drawScreens(); blankButton(); show(false);
});

$('mail').onclick = () => navigator.clipboard.writeText($('mail').textContent).then(() => { $('mailhint').textContent = 'Email copied'; });

// ---------- app updates: checked quietly at start; nothing installs until the button is pressed
async function checkUpdate(asked) {
  if (asked) say('Checking for updates…');
  const r = await api.checkUpdate();
  if (r.version) { const b = $('update'); b.hidden = false; b.textContent = `⬇ Update to ${r.version}`; say(`Version ${r.version} is ready. Press Update at the top.`); }
  else if (asked) say(r.error ? 'Could not check for updates. Check the internet connection.' : `You have the latest version (${r.current}).`);
}
$('upd').onclick = () => checkUpdate(true);
$('update').onclick = async () => {
  if (presenting) return say('Stop presenting first, then update.');
  const win = navigator.platform.startsWith('Win');
  if (!confirm(win ? 'Update now? The app will close, update and open again. Your songs and settings are kept.' : 'Download the update now? Your songs and settings are kept.')) return;
  const b = $('update'), label = b.textContent; b.disabled = true; b.textContent = 'Downloading…'; save();
  if (!await api.installUpdate()) say('The update did not download. Try again on a good internet connection.');
  else if (!win) say('Downloaded. Quit Aradhana, then replace the old app with the new one.');
  b.disabled = false; b.textContent = label;
};
checkUpdate(false);
