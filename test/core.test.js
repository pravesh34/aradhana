const a = require('assert'), C = require('../src/core');
let s = C.slides('a\nb\n\nChorus:\nc\n\nd\ne\nf\ng\nh', 4);
a.deepEqual(s.map(x => x.label), ['Verse 1', 'Chorus', 'Verse 2 (1/2)', 'Verse 2 (2/2)']); a.equal(s[2].lines.length, 3);
a.equal(C.sections('पद २:\nक')[0].label, 'Verse 2');
a.equal(C.transpose('Bbm7/F', 2), 'Cm7/G'); a.equal(C.transpose('C', -1), 'B'); a.equal(C.stripChords('[G]Hi [Am7]yo'), 'Hi yo');
a.equal(C.romanize('नमुना गीत'), 'namunaa git');
const L = [{ title: 'नमुना गीत', text: 'x' }, { title: 'Amazing Grace', text: 'y', number: '12' }];
a.equal(C.search(L, 'namuna geet')[0], L[0]); a.equal(C.search(L, '१२')[0], L[1]); a.equal(C.search(L, 'qxjk').length, 0);
a.equal(C.parseImport('a.txt', 'One\nl1\n===\n{title: Two}\n{artist: Me}\nl2').length, 2); a.equal(C.parseImport('a.json', '{"songs":[{"title":"T","text":"x"},{}]}').length, 1);
console.log('all tests passed');

{ const s = C.fromSource({ artists: [{ id: 'a', name: 'A' }], songs: [{ id: 1, name: 'T', artist: 'a', nepaliLyrics: 'x' }], kids: [{ id: 1, name: 'dup', nepaliLyrics: 'y' }] });
  require('assert').deepStrictEqual([s.length, s[0].id, s[0].author], [1, 'n1', 'A']);
  require('assert').strictEqual(C.addNew([], s).length, 1); require('assert').strictEqual(C.addNew(s, s).length, 0); require('assert').strictEqual(C.addNew([], s, ['n1']).length, 0); }

{ const k = require('../src/church.json').songs, other = [...require('../src/library.json').songs, ...require('../src/english.json').songs], ids = new Set(other.map(s => s.id));
  require('assert').strictEqual(k.length, 104); require('assert').ok(k.every(s => s.type === 'church' && s.title && C.slides(s.text, 4).length && !ids.has(s.id)));
  require('assert').strictEqual(new Set(k.map(s => s.id)).size, 104); console.log('hymnbook songs ok'); }

{ const n = C.names({ title: 'Happy Hunu Hai', text: '[A]जाउँ न साथी\nह्याप्पी हुनु है' }); require('assert').ok(n.en === 'Happy Hunu Hai' && /[\u0900-\u097F]/.test(n.ne));
  require('assert').strictEqual(C.names({ title: 'नमुना गीत', text: 'x' }).en, 'Namunaa git');
  require('assert').strictEqual(C.names({ title: 'Amazing Grace', type: 'english', text: 'x' }).ne, '');
  const all = ['library', 'church'].flatMap(f => require('../src/' + f + '.json').songs);
  console.time('names'); const miss = all.filter(s => !C.names(s).ne || !C.names(s).en); console.timeEnd('names'); console.log('without both titles:', miss.length, 'of', all.length); }

{ const U = require('../src/update'), ok = require('assert');
  ok.ok(U.newer('v0.10.0', '0.9.9') && !U.newer('0.9.0', '0.9.0') && !U.newer('0.8.1', '0.9.0'));
  const asset = { name: 'Aradhana-Setup.exe', size: 1, digest: 'sha256:' + 'a'.repeat(64), browser_download_url: `https://github.com/${U.REPO}/releases/download/v1.0.0/Aradhana-Setup.exe` };
  const rel = x => ({ tag_name: 'v1.0.0', assets: [{ ...asset, ...x }] });
  ok.strictEqual(U.pick(rel(), '0.9.0', 'win32', 'x64').version, '1.0.0');
  ok.strictEqual(U.pick(rel(), '1.0.0', 'win32', 'x64'), null);
  ok.strictEqual(U.pick(rel({ digest: '' }), '0.9.0', 'win32', 'x64'), null);
  ok.strictEqual(U.pick(rel({ browser_download_url: 'https://example.com/x.exe' }), '0.9.0', 'win32', 'x64'), null);
  console.log('update checks ok'); }
