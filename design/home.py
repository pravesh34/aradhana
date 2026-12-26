import json, collections
L=json.load(open('/home/claude/presenter/src/library.json')); L=L if isinstance(L,list) else L['songs']
c=collections.Counter(s['type'] for s in L); a=collections.Counter(s['author'] for s in L if s['author'] and 'Translated' not in s['author'] and 'unknown' not in s['author'].lower())
css=open('mockup.html').read().split('<style>')[1].split('</style>')[0]
cats=[("भ","Bhajan",c['bhajan'],"#5b3a12"),("को","Chorus",c['chorus'],"#123f5b"),("बा","Kids",c['kids'],"#1d5236"),("गी","Songs",c['songs'],"#47235a")]
cards=''.join(f'<div class="cat" style="background:linear-gradient(150deg,{col},#161c21)"><i>{g}</i><b>{n}</b><span>{k:,} songs</span></div>' for g,n,k,col in cats)
arts=''.join(f'<div class="art"><u>{"".join(w[0] for w in n.split()[:2]).upper()}</u><div><b>{n}</b><span>{k} songs</span></div></div>' for n,k in a.most_common(10))
html=f'''<!doctype html><meta charset="utf-8"><style>{css}
body{{display:grid;grid-template:56px 1fr 28px/210px 1fr 300px}}
.nav1{{padding:9px 12px;border-radius:8px;margin-bottom:3px;color:#c3ced4}}.nav1.on{{background:#33290f;color:#ffd98a}}
main{{padding:22px 26px}}h1{{font-size:24px;margin-bottom:14px}}
.big{{border:1px solid #3a474f;background:#1d252b;border-radius:14px;padding:15px 18px;font-size:16px;color:#8b9aa4;margin-bottom:8px}}
.chips{{display:flex;gap:8px;margin-bottom:22px}}.chips i{{padding:4px 13px;border-radius:20px;border:1px solid #2d3840;font-size:12px}}.chips i.on{{background:#e3a12f;color:#1b1304;border-color:#e3a12f}}
.cats{{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:10px 0 26px}}.cat{{height:150px;border-radius:16px;border:1px solid #2d3840;padding:16px;display:flex;flex-direction:column;justify-content:flex-end}}
.cat i{{font:700 34px "Noto Sans Devanagari";margin-bottom:auto;opacity:.85}}.cat b{{font-size:19px}}.cat span,.art span{{color:#a9b7be;font-size:12px}}
.arts{{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}}.art{{display:flex;gap:11px;align-items:center;background:#161c21;border:1px solid #262f36;border-radius:12px;padding:10px 12px}}
.art u{{width:38px;height:38px;border-radius:19px;background:#2b363e;display:flex;align-items:center;justify-content:center;font-size:12px;color:#ffd98a}}.art b{{display:block;font-weight:600;font-size:13px}}
.head{{display:flex;justify-content:space-between}}
.box{{background:#1a2127;border:1px solid #262f36;border-radius:12px;padding:12px;margin-top:8px}}.box div{{padding:6px 0}}.box .btn{{display:block;text-align:center;margin-top:8px}}
</style>
<header><b><i>●</i> Worship Presenter</b><span class="sp"></span><span class="btn">+ Song</span><span class="btn">Import</span><span class="btn gold">▶ Present</span></header>
<aside id="l">{"".join(f'<div class="nav1{" on" if i==0 else ""}">{n}</div>' for i,n in enumerate(["Home","Bhajan","Chorus","Kids","Songs","Artists","Service lists","Customise"]))}</aside>
<main><h1>What are we singing today?</h1><div class="big">⌕ &nbsp;Search by title, number, artist or any line</div>
<div class="chips"><i class="on">All</i><i>Title</i><i>Number</i><i>Artist</i><i>Lyrics</i></div>
<h4>Browse</h4><div class="cats">{cards}</div>
<div class="head"><h4>Artists</h4><span style="color:#e3a12f">See all {len(a):,} →</span></div><div class="arts">{arts}</div></main>
<aside id="r"><div><h4>Today's service</h4><div class="box"><div>1. Sample song one</div><div>2. Announcement</div><div>3. Sample song three</div><span class="btn gold">▶ Start presenting</span></div></div>
<div><h4>Add to service</h4><div class="box"><span class="btn">+ Bible verse</span><span class="btn">+ Announcement</span></div></div>
<div><h4>Recently sung</h4><div class="box"><div>Sample song two</div><div>Sample song five</div><div>Sample song four</div></div></div></aside>
<footer>{len(L):,} songs, ready offline<span class="sp"></span>Developed by Pravesh · Built with Claude</footer>'''
open('home.html','w').write(html); print(c,len(a))
