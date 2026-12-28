// Pure logic shared by the app and the tests.
(function (root) {
  const HEAD = /^\s*[\[{(]?\s*(verse|chorus|bridge|pre-?chorus|intro|ending|tag|पद|कोरस)\s*([0-9०-९]*)\s*[\])}]?\s*[:\-–—]*\s*$/i;
  const CHORD = /\[([A-G][#b]?[^\]\s]*)\]/g;
  const SH = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  const FLAT = { Db:'C#', Eb:'D#', Gb:'F#', Ab:'G#', Bb:'A#', Cb:'B', Fb:'E' };
  const digits = s => s.replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d));
  const stripChords = s => s.replace(/\[\s*[A-G][^\]]*\]/g, '');

  function sections(text) {
    const out = []; let cur = null, verse = 0;
    const start = (kind, label) => { cur = { kind, label, lines: [] }; out.push(cur); };
    for (let raw of String(text || '').replace(/\r/g, '').replace(/\[\s*([A-G][#b]?[^\]\s]*)\s*\]/g, '[$1]').split('\n')) {
      const d = raw.trim().match(/^\{\s*(soc|eoc|start_of_chorus|end_of_chorus)\s*\}$/i);
      if (d) { cur = null; if (/^(soc|start)/i.test(d[1])) start('chorus', 'Chorus'); continue; }
      if (raw.trim() === ':') continue;
      raw = raw.replace(/\{[^}]*\}?/g, m => /^\{(soc|eoc)/i.test(m) ? '' : m.replace(/[{}]/g, ''));
      if (/^\s*(music|intro|solo|interlude)\s*([:\-–]|\|)/i.test(raw)) continue;   // musician notes are not sung
      const h = raw.match(HEAD);
      if (h) {
        let k = h[1].toLowerCase().replace('-', '');
        if (k === 'पद') k = 'verse'; if (k === 'कोरस') k = 'chorus';
        const n = digits(h[2]);
        if (k === 'verse') verse = n ? +n : verse + 1;
        const name = k === 'prechorus' ? 'Pre-chorus' : k[0].toUpperCase() + k.slice(1);
        start(k, k === 'verse' ? name + ' ' + verse : name + (n ? ' ' + n : ''));
      } else if (!raw.trim()) {
        if (cur && cur.lines.length) cur = null;       // a blank line ends the section
      } else {
        if (!cur) { verse++; start('verse', 'Verse ' + verse); }
        cur.lines.push(raw.trim());
      }
    }
    return out.filter(s => s.lines.length);
  }
  // One section per slide. Long sections split evenly, so no slide holds one stray line.
  function slides(text, max = 4) {
    const out = [];
    for (const s of sections(text)) {
      const parts = Math.ceil(s.lines.length / max), size = Math.ceil(s.lines.length / parts);
      for (let i = 0; i < parts; i++) out.push({ kind: s.kind, first: i === 0,
        label: s.label + (parts > 1 ? ` (${i + 1}/${parts})` : ''), lines: s.lines.slice(i * size, (i + 1) * size) });
    }
    return out;
  }
  // Announcements and verses: no section headings, a blank line starts a new slide.
  function plainSlides(text, max = 4, title = '') {
    return String(text || '').replace(/\r/g, '').split(/\n\s*\n/).map(b => b.split('\n').map(l => l.trim()).filter(Boolean)).filter(b => b.length)
      .flatMap(b => Array.from({ length: Math.ceil(b.length / max) }, (_, i) => b.slice(i * max, (i + 1) * max)))
      .map((lines, i) => ({ kind: 'note', first: i === 0, label: title || 'Slide', lines }));
  }
  const note = (n, by) => SH[((SH.indexOf(FLAT[n] || n) + by) % 12 + 12) % 12];
  const transpose = (chord, by) => by ? chord.replace(/(^|\/)([A-G][#b]?)/g, (_, p, n) => p + note(n, by)) : chord;

  const V = { 'अ':'a','आ':'aa','इ':'i','ई':'i','उ':'u','ऊ':'u','ऋ':'ri','ए':'e','ऐ':'ai','ओ':'o','औ':'au' };
  const M = { 'ा':'aa','ि':'i','ी':'i','ु':'u','ू':'u','ृ':'ri','े':'e','ै':'ai','ो':'o','ौ':'au' };
  const K = { 'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ng','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'ny','ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'w','श':'sh','ष':'sh','स':'s','ह':'h' };
  function romanize(s) {
    return digits(s.normalize('NFC')).replace(/[\u0900-\u097F]+/g, w => {
      let r = '';
      for (let i = 0; i < w.length; i++) {
        const c = w[i], n = w[i + 1];
        if (K[c]) { r += K[c]; if (n === '्') i++; else if (M[n]) { r += M[n]; i++; } else if (n !== undefined || w.length === 1 || c === 'छ' || w[i - 1] === '्') r += 'a'; }
        else r += V[c] || ({ 'ं':'n','ँ':'n','ः':'h','।':'.','॥':'.' }[c] || '');
      }
      return r;
    });
  }
  // Loose key: spelling variants of romanized Nepali fold together.
  const key = s => romanize(stripChords(String(s || ''))).toLowerCase().replace(/[^a-z0-9]+/g, ' ')
    .replace(/chh/g, 'ch').replace(/sh/g, 's').replace(/ph/g, 'f').replace(/[wv]/g, 'b').replace(/ee/g, 'i').replace(/oo/g, 'u')
    .replace(/([a-z])\1+/g, '$1').replace(/a\b/g, '').replace(/ +/g, ' ').trim();
  // Every song gets a Nepali and an English (romanized) title. The Nepali one is read from the lyrics when the stored title is in Latin letters.
  const DEV = /[\u0900-\u097F]/, named = new WeakMap();
  const tidy = s => s.replace(/^[\s\d०-९().:ः\-–]+|[\s\d०-९.…,!?\-–|।॥()×{}:]+$/g, '').trim();
  const lyricLines = text => String(text || '').split('\n').map(l => tidy(stripChords(l).replace(/^\s*(chorus|कोरस|कोः|को\s*[.:ः])[\s:ः.\-–]*/i, '').replace(/ +/g, ' '))).filter(l => DEV.test(l) && l.replace(/[^\u0900-\u097F]/g, '').length > 3);
  function findPhrase(title, lines) {
    const want = key(title).replace(/ /g, ''), n = title.trim().split(/\s+/).length; let best = '', score = 0;
    if (!want) return '';
    for (const line of lines) {
      const words = line.split(' '), k = words.map(w => key(w).replace(/ /g, ''));
      for (let i = 0; i < words.length; i++) for (const len of [n, n - 1, n + 1]) {
        if (len < 1 || i + len > words.length) continue;
        const got = k.slice(i, i + len).join(''); let p = 0; while (p < want.length && want[p] === got[p]) p++;
        const sc = p / Math.max(want.length, got.length);
        if (sc > score) { score = sc; best = words.slice(i, i + len).join(' '); }
      }
      if (score === 1) break;
    }
    return score >= 0.75 ? tidy(best) : '';
  }
  function names(s) {
    let c = named.get(s);
    if (c && c.title === s.title && c.text === s.text) return c;
    const title = String(s.title || ''); let ne = '', en = title;
    if (DEV.test(title)) { ne = title; en = romanize(title).replace(/^[^a-z]*[a-z]/, x => x.toUpperCase()); }
    else if (s.type !== 'english' && !s.kind) { const lines = lyricLines(s.text); ne = findPhrase(title, lines) || (lines[0] || '').slice(0, 60); }
    named.set(s, c = { title: s.title, text: s.text, ne, en });
    return c;
  }
  const cache = new WeakMap();   // folding 2,000 songs on every keystroke is too slow
  function keys(s) {
    let c = cache.get(s);
    if (!c || c.title !== s.title || c.text !== s.text || c.author !== s.author) cache.set(s, c = { title: s.title, text: s.text, author: s.author, t: [s.title, names(s).ne, names(s).en].map(key), b: key([s.author, s.text, s.translit].join(' ')) });
    return c;
  }
  function search(songs, q) {
    const k = key(q); if (!k) return songs.slice();
    return songs.map(s => {
      const { t, b } = keys(s);
      return [String(s.number || '') === digits(q.trim()) ? 0 : t.some(x => x.startsWith(k)) ? 1 : t.some(x => x.includes(k)) ? 2 : b.includes(k) ? 3 : k.split(' ').every(w => (t.join(' ') + ' ' + b).includes(w)) ? 4 : 9, s];
    }).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  // .json: array of songs, or {songs:[...]}. .txt: songs separated by a line of ===, with title on the first line.
  function parseImport(name, body) {
    body = body.replace(/^\uFEFF/, '');
    if (/\.json$/i.test(name)) {
      const d = JSON.parse(body), a = Array.isArray(d) ? d : d.songs;
      if (!Array.isArray(a)) throw new Error('No song list found');
      return a.filter(s => s && s.title && s.text).map(s => ({ title: String(s.title), author: String(s.author || ''), number: String(s.number || ''), text: String(s.text), rights: String(s.rights || ''), ...(s.translit && { translit: String(s.translit) }) }));
    }
    return body.replace(/\r/g, '').split(/^={3,}\s*$/m).map(b => b.trim()).filter(Boolean).map(b => {
      const L = b.split('\n'), s = { title: '', author: '', number: '', rights: '', text: '' }; const rest = [];
      for (const l of L) { const m = l.match(/^\{(title|artist|author|number|copyright)\s*:\s*(.*?)\}\s*$/i);
        if (m) s[{ title:'title', artist:'author', author:'author', number:'number', copyright:'rights' }[m[1].toLowerCase()]] = m[2]; else rest.push(l); }
      if (!s.title) s.title = (rest.shift() || '').trim();
      s.text = rest.join('\n').trim(); return s;
    }).filter(s => s.title && s.text);
  }
  const RIGHTS = "From Nepali Christian Lyrics & Chords, used with the developer's permission";
  const COLLECTIONS = ['songs', 'bhajan', 'chorus', 'kids'];
  // Turns the developer's published JSON ({artists, songs, bhajan, chorus, kids}) into library songs.
  function fromSource(src) {
    const list = d => Array.isArray(d) ? d : Object.values(d || {}), names = new Map(list(src.artists).map(a => [a.id, a.name])), seen = new Set(), out = [];
    for (const c of COLLECTIONS) for (const s of list(src[c])) {
      const title = String(s.name || '').trim(), text = String(s.nepaliLyrics || s.translitLyrics || '').trim(), id = 'n' + s.id;
      if (!title || !text || seen.has(id)) continue; seen.add(id);
      out.push({ id, title, author: names.get(s.artist) || '', number: String(s.songNumber || ''), type: c, text, translit: String(s.translitLyrics || '').trim(), rights: RIGHTS });
    }
    return out;
  }
  // Adds new songs only, so nothing the user edited is ever overwritten. Deleted songs stay deleted.
  function addNew(songs, incoming, removed = []) {
    const have = new Set([...songs.map(s => s.id), ...removed]), same = new Set(songs.map(s => s.title + '\n' + s.text.trim()));
    return incoming.filter(s => !have.has(s.id) && !same.has(s.title + '\n' + s.text.trim()));
  }
  const api = { plainSlides, fromSource, addNew, COLLECTIONS, sections, slides, transpose, romanize, key, search, names, parseImport, stripChords, CHORD };
  if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(this);
