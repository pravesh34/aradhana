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
