// Holding screens: welcome, pictures, special days. One is the default (key B, and whenever no song is showing).
const SCREEN = { name: '', heading: '', message: '', bg: '#14305c', bg2: '#071229', gradient: true, image: '', fit: 'cover', dark: 30,
  color: '#ffffff', sub: '#ffd98a', size: 96, small: 44, align: 'center', valign: 'middle', bold: true, shadow: true, font: 'Kohinoor Devanagari' };
const seedScreens = () => [
  ['Church welcome', 'स्वागत छ', 'Welcome to our church', {}],
  ['Jesus', 'येशू नै प्रभु हुनुहुन्छ', 'Jesus is Lord', { bg: '#3a2410', bg2: '#0d0703' }],
  ['Mother\'s Day', 'मातृ दिवसको शुभकामना', 'Happy Mother\'s Day', { bg: '#7a2448', bg2: '#2a0a1c', sub: '#ffd1e0' }],
].map(([name, heading, message, look]) => ({ ...SCREEN, ...look, id: crypto.randomUUID(), name, heading, message }));
const screenOf = id => db.screens.find(s => s.id === id);
const screenName = id => screenOf(id)?.name || 'Black screen';
function screenData(id) {
  const s = screenOf(id); if (!s) return { blank: true, theme: db.opt.theme };
  const split = (v, small) => v.split('\n').filter(x => x.trim()).map(text => ({ text, small }));
  const theme = { bg: s.bg, bg2: s.bg2, gradient: s.gradient, image: s.image, fit: s.fit, dark: s.dark, color: s.color, sub: s.sub, ne: s.size, en: s.small,
    align: s.align, valign: s.valign, bold: s.bold, shadow: s.shadow, font: s.font || SCREEN.font, spacing: 1.4, lang: 'ne-en', width: 100, offset: 0 };
  return { theme, ref: '', lines: [...split(s.heading, false), ...split(s.message, true)] };
}
function blankButton() {
  const b = $('blank'); b.textContent = hold ? `● ${screenName(hold)} ▾` : 'Screens ▾'; b.classList.toggle('on', !!hold);
}
function showScreen(id) {
  if ($('pres').hidden) { if (cur && item(cur)) show(true); else browse({}); }
  hold = id; send(true);
}
function drawMenu() {
  const m = $('menu'); m.replaceChildren();
  if (hold) m.append(btn('← Back to the song', 'wide', () => { hold = null; m.hidden = true; send(true); }));
  const thumbs = [];
  for (const id of ['black', ...db.screens.map(s => s.id)]) {
    const row = el('div', 'sr' + (hold === id ? ' on' : '')), main = btn(null, 'pick', () => { m.hidden = true; showScreen(id); }), f = el('span', 'frame'), c = el('div', 'stage canvas');
    f.append(c); main.append(f, el('span', '', screenName(id))); thumbs.push([f, c, id]);
    const star = btn(db.opt.screen === id ? '★ Default' : '☆', 'm', () => { db.opt.screen = id; save(); drawMenu(); if (!liveData()) send(); say(`“${screenName(id)}” is now the default screen.`); });
    star.title = 'Use as the default screen'; row.append(main, star);
    if (id !== 'black') row.append(btn('Edit', 'm', () => editScreen(screenOf(id))), btn('Delete', 'm', () => removeScreen(screenOf(id))));
    m.append(row);
  }
  m.append(btn('+ Add a new screen', 'gold wide', () => editScreen(null)));
  thumbs.forEach(([f, c, id]) => { scaleStage(f); Stage.draw(c, screenData(id)); });
}
$('blank').onclick = () => { const m = $('menu'); m.hidden = !m.hidden; if (!m.hidden) drawMenu(); };
addEventListener('mousedown', e => { if (!e.target.closest('#menu,#blank')) $('menu').hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape') $('menu').hidden = true; });

let draft = null, editingScreen = null;
function editScreen(s) {
  editingScreen = s; draft = { ...SCREEN, ...s, id: s?.id || 'draft' }; $('menu').hidden = true;
  $('sHead').textContent = s ? 'Edit screen' : 'New screen'; $('sDel').hidden = $('sCopy').hidden = !s; $('scr').returnValue = '';
  drawForm(); $('scr').showModal(); requestAnimationFrame(paintDraft);
}
// The draft is drawn without touching the saved screens.
function paintDraft() {
  const saved = db.screens; db.screens = [draft]; scaleStage($('sFrame')); Stage.draw($('sPv'), screenData(draft.id)); db.screens = saved;
}
function drawForm() {
  const box = $('sForm'), d = draft; box.replaceChildren();
  const opt = (name, ...kids) => { const r = el('div', 'opt'); r.append(el('span', '', name), ...kids); box.append(r); };
  const input = (tag, k, type) => { const i = el(tag); if (type) i.type = type; i.value = d[k]; i.setAttribute('aria-label', k); i.oninput = () => { d[k] = type === 'range' ? +i.value : i.value; paintDraft(); }; return i; };
  const range = (name, k, min, max) => { const i = input('input', k, 'range'); Object.assign(i, { min, max }); i.value = d[k]; opt(name, i); };
  const seg = (name, k, values) => { const g = el('div', 'seg'); for (const [v, t] of values) g.append(btn(t, d[k] === v ? 'on' : '', () => { d[k] = v; drawForm(); paintDraft(); })); opt(name, g); };
  const title = input('input', 'name', 'text'); title.required = true; title.placeholder = 'For example, Christmas'; opt('Menu name', title);
  opt('Big text', input('textarea', 'heading')); opt('Small text', input('textarea', 'message'));
  opt('Photo', btn(d.image ? 'Change…' : 'Choose photo…', '', async () => { const p = await api.pickImage(); if (p) { d.image = p; drawForm(); paintDraft(); } }), ...(d.image ? [btn('Remove', '', () => { d.image = ''; drawForm(); paintDraft(); })] : []));
  if (d.image) { seg('Photo size', 'fit', [['cover', 'Fill screen'], ['contain', 'Show whole']]); range('Darken', 'dark', 0, 85); }
  opt('Background', input('input', 'bg', 'color'), ...(d.gradient ? [el('b', '', 'to'), input('input', 'bg2', 'color')] : []));
  seg('Gradient', 'gradient', [[true, 'On'], [false, 'Off']]);
  opt('Text colours', el('b', '', 'Big'), input('input', 'color', 'color'), el('b', '', 'Small'), input('input', 'sub', 'color'));
  const font = el('select'); font.setAttribute('aria-label', 'Font'); for (const [v, n] of [['Kohinoor Devanagari', 'Kohinoor'], ['Devanagari Sangam MN', 'Sangam'], ['Devanagari MT', 'Devanagari MT'], ['ITF Devanagari', 'ITF']]) font.append(new Option(n, v));
  font.value = d.font; font.onchange = () => { d.font = font.value; paintDraft(); }; opt('Font', font);
  range('Big size', 'size', 32, 160); range('Small size', 'small', 20, 100);
  seg('Alignment', 'align', [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']]);
  seg('Position', 'valign', [['top', 'Top'], ['middle', 'Middle'], ['bottom', 'Bottom']]);
  seg('Bold', 'bold', [[true, 'On'], [false, 'Off']]); seg('Shadow', 'shadow', [[true, 'On'], [false, 'Off']]);
}
$('scr').onclose = () => {
  if ($('scr').returnValue !== 'ok') return;
  draft.name = draft.name.trim() || 'My screen';
  if (editingScreen) Object.assign(editingScreen, draft); else db.screens.push({ ...draft, id: crypto.randomUUID() });
  save(); say(`Saved “${draft.name}”.`); if (liveData() && !hold) preview(); else send();
};
function removeScreen(s) {
  if (!confirm(`Delete the screen “${s.name}”?`)) return false;
  db.screens = db.screens.filter(x => x !== s); if (db.opt.screen === s.id) db.opt.screen = 'black'; if (hold === s.id) hold = null;
  save(); send(); if (!$('menu').hidden) drawMenu(); say('Screen deleted.'); return true;
}
$('sDel').onclick = () => { if (removeScreen(editingScreen)) $('scr').close('no'); };
$('sCopy').onclick = () => { editingScreen = null; draft = { ...draft, id: 'draft', name: draft.name + ' copy' }; $('sHead').textContent = 'New screen'; $('sDel').hidden = $('sCopy').hidden = true; drawForm(); paintDraft(); };
