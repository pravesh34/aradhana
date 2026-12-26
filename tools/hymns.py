# Turns Open Hymnal ABC files (public domain) into plain verses.
import re, glob, json, collections

def clean(s):
    s = s.replace('\\-', '\u2011')
    s = re.sub(r'<[^>]*>', '', s)
    s = re.sub(r'\$\d|[*_|]', ' ', s)
    s = s.replace('~', ' ')
    s = re.sub(r'-\s+', '', s)                      # join syllables
    s = re.sub(r'\s+([,.;:!?’”)])', r'\1', s)
    return re.sub(r'\s+', ' ', s).strip().replace('\u2011', '-').replace("\\'", "'").replace('``', '“').replace("''", '”')

def lines(text):
    text = re.sub(r'(\w)- (?=[a-z])', r'\1-', text)
    text = re.sub(r"\\['`^\"](\w)", r'\1', text).replace('\\', '')
    out = []
    for part in re.split(r'(?<=[.;:!?,])["”’]?\s+(?=["“‘]?[A-Z])', text):
        while len(part) > 62:
            cut = max(part.rfind(', ', 20, 58), part.rfind('; ', 20, 58))
            if cut < 0: cut = part.rfind(' ', 20, 48)
            if cut < 0: break
            out.append(part[:cut + 1].strip()); part = part[cut + 1:].strip()
        out.append(part)
    return [l for l in out if l]

def parse(path):
    data = open(path, 'rb').read()
    try: data = data.decode('utf-8')
    except UnicodeDecodeError: data = data.decode('cp1252', errors='replace')
    raw = data.replace('\r', '').split('\n')
    head = {k: [l[2:].strip() for l in raw if l.startswith(k + ':')] for k in 'TCW'}
    meta = ' '.join(head['C'])
    if not re.search(r'copyright:\s*public domain', meta, re.I): return None
    # consecutive w: lines = one line of music; k-th line belongs to verse k
    groups, cur, voice = [], [], None
    for l in raw:
        if l.startswith('w:'): cur.append(l[2:].strip())
        else:
            if cur: groups.append(cur); cur = []
    if cur: groups.append(cur)
    n = max((len(g) for g in groups), default=0)
    if not n: return None
    verses, chorus, started = [''] * n, '', False
    for i, g in enumerate(groups):
        if len(g) == n:
            for k in range(n): verses[k] += ' ' + g[k]
        elif len(g) == 1:
            if i > 0 and all(len(x) == 1 for x in groups[i:]): chorus += ' ' + g[0]
            else:
                for k in range(n): verses[k] += ' ' + g[0]
        else:
            for k, x in enumerate(g): verses[k] += ' ' + x
    verses = [clean(re.sub(r'^\s*\d+\.~?|(?<=\s)\d+\.~', ' ', v)) for v in verses]
    chorus = clean(chorus)
    extra = []
    block = ''
    for w in head['W'] + ['']:
        if w.strip(): block += ('\n' if block else '') + w.strip()
        elif block:
            extra.append([clean(x) for x in re.sub(r'^\d+\.\s*', '', block).split('\n')]); block = ''
    blocks = []
    for v in [lines(v) for v in verses if v] + [e for e in extra if e]:
        blocks.append('\n'.join(v))
        if chorus: blocks.append('Chorus:\n' + '\n'.join(lines(chorus)))
    m = re.search(r'Words:\s*(.*?)(?=\s+Music:|\s+copyright:|$)', meta)
    words = (m.group(1) if m else '').strip(' .')
    author = re.split(r',? (?=(?:c\. ?)?\d{3,4})|\.\s\s|\s\(', words)[0].strip(' .,')
    return dict(title=head['T'][0] if head['T'] else '', author=author if 0 < len(author) < 45 else '', words=words, text='\n\n'.join(blocks))

english = re.compile(r'\b(the|and|of|to|thy|my|our|is)\b', re.I)
out, seen, skipped = [], set(), collections.Counter()
for p in sorted(glob.glob('/tmp/src-pd/openhymnal/Complete/*/*.abc')):
    h = parse(p)
    if not h or not h['title'] or len(h['text']) < 120: skipped['unusable'] += 1; continue
    w = h['text'].split()
    if len(english.findall(h['text'])) < len(w) * .08: skipped['not English'] += 1; continue
    k = re.sub(r'\W', '', h['title'].lower())
    if k in seen: skipped['duplicate'] += 1; continue
    seen.add(k)
    out.append(dict(id='oh-' + k[:60], title=h['title'], author=h['author'], number='', type='english', text=h['text'], rights='Public domain (Open Hymnal Project)' + ('. Words: ' + h['words'] if h['words'] else '')))
out.sort(key=lambda s: s['title'])
json.dump({'songs': out}, open('/home/claude/presenter/src/english.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), dict(skipped), 'with chorus', sum('Chorus:' in s['text'] for s in out))
odd = [s['title'] for s in out if re.search(r'[\\{}^=]|\d\.|\w- ', s['text'])]
print('odd', len(odd), odd[:12])
for t in ['Amazing Grace', 'Blessed Assurance']:
    for s in out:
        if s['title'].startswith(t): print('=====', s['title'], '|', s['author']); print(s['text'][:420]); break

import unicodedata
for x in [x for x in out if x['title'] in odd[:6]]:
    m = re.search(r'.{0,30}([\\{}^=]|\d\.|\w- ).{0,30}', x['text']); print(x['title'], '>>', m.group(0) if m else '')
print('bad chars', sum('\ufffd' in x['text'] for x in out))
