lines=[("यो पहिलो नमुना हरफ हो","yo pahilo namuna haraf ho"),("यो दोस्रो नमुना हरफ हो","yo dosro namuna haraf ho"),("यहाँ गीतको शब्द आउँछ","yahaan geetko shabda aaunchha"),("सबैले सजिलै पढ्न सक्छन्","sabaile sajilai padhna sakchhan")]
def slide(cls=''):
    return ''.join(f'<div class="ne">{a}</div><div class="en">{b}</div>' for a,b in lines[:3 if cls else 2])
def card(n,label,on=False):
    return f'<div class="card{" on" if on else ""}"><div class="lab"><b>{n}</b>{label}</div><div class="mini">{slide()}</div></div>'
songs=["Sample song one","Sample song two","Sample song three","Sample song four","Sample song five","Sample song six","Sample song seven"]
def seg(label,opts,on): return f'<div class="row"><span>{label}</span><div class="seg">'+''.join(f'<i class="{"on" if o==on else ""}">{o}</i>' for o in opts)+'</div></div>'
def sl(label,pct,val): return f'<div class="row"><span>{label}</span><div class="sl"><u style="width:{pct}%"></u><s style="left:{pct}%"></s></div><em>{val}</em></div>'
html=f'''<!doctype html><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0}}i,em,u,s{{font-style:normal;text-decoration:none}}
body{{width:1440px;height:900px;background:#0e1216;color:#e8edf0;font:13px Inter,system-ui,sans-serif;display:grid;grid-template:56px 1fr 28px/250px 1fr 470px;overflow:hidden}}
header,footer{{grid-column:1/-1;display:flex;align-items:center;gap:10px;padding:0 16px;background:#161c21;border-bottom:1px solid #262f36}}
header b{{font-size:16px;margin-right:24px}}header b i{{color:#e3a12f}}
.btn{{border:1px solid #2d3840;background:#1d252b;border-radius:8px;padding:7px 13px;white-space:nowrap}}.gold{{background:#e3a12f;border-color:#e3a12f;color:#1b1304;font-weight:600}}.sp{{flex:1}}
aside{{background:#14191e;padding:12px;overflow:hidden}}#l{{border-right:1px solid #262f36}}#r{{border-left:1px solid #262f36;display:flex;flex-direction:column;gap:10px}}
h4{{font-size:11px;letter-spacing:.09em;color:#8b9aa4;text-transform:uppercase;font-weight:600}}
.search{{border:1px solid #2d3840;background:#1d252b;border-radius:8px;padding:8px 11px;color:#8b9aa4;margin-bottom:10px}}
.song{{padding:8px 10px;border-radius:8px;margin-top:2px}}.song.on{{background:#33290f;color:#ffd98a}}
main{{padding:14px 16px;overflow:hidden}}main .top{{display:flex;align-items:center;margin-bottom:12px}}main h2{{font-size:19px;flex:1}}
.grid{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}
.card{{border:2px solid #262f36;border-radius:10px;overflow:hidden;background:#161c21}}.card.on{{border-color:#35b26f;box-shadow:0 0 0 3px #35b26f44}}
.lab{{padding:6px 10px;color:#8b9aa4;font-size:11px;text-transform:uppercase}}.lab b{{color:#e3a12f;margin-right:8px}}
.mini,.screen{{background:linear-gradient(160deg,#14305c,#071229);display:flex;flex-direction:column;justify-content:center;align-items:center;font-family:"Noto Sans Devanagari",sans-serif}}
.mini{{height:120px}}.mini .ne{{font-size:14px;font-weight:700}}.mini .en{{font-size:10px;color:#ffd98a}}
.head{{display:flex;justify-content:space-between;align-items:center}}.live{{color:#35b26f;font-size:12px}}
.screen{{height:251px;border-radius:10px;border:2px solid #35b26f}}.screen .ne{{font-size:23px;font-weight:700;line-height:1.35}}.screen .en{{font-size:14px;color:#ffd98a}}
.nav{{display:flex;gap:8px}}.nav .btn{{flex:1;text-align:center}}
.panel{{background:#1a2127;border:1px solid #262f36;border-radius:12px;padding:12px;flex:1}}
.tabs{{display:flex;gap:4px;margin:8px 0 6px}}.tabs i{{flex:1;text-align:center;padding:6px;border-radius:7px;background:#232c33}}.tabs i.on{{background:#e3a12f;color:#1b1304;font-weight:600}}
.row{{display:flex;align-items:center;gap:10px;height:34px}}.row>span{{width:105px;color:#b9c5cc}}
.sl{{flex:1;height:4px;background:#2f3a42;border-radius:2px;position:relative}}.sl u{{display:block;height:4px;background:#e3a12f}}.sl s{{position:absolute;top:-5px;width:14px;height:14px;border-radius:7px;background:#fff;margin-left:-7px}}em{{width:42px;text-align:right;color:#8b9aa4}}
.seg{{flex:1;display:flex;background:#12171b;border:1px solid #2d3840;border-radius:8px;padding:2px}}.seg i{{flex:1;text-align:center;padding:3px 0;border-radius:6px;white-space:nowrap}}.seg i.on{{background:#33414b}}
.sw{{width:30px;height:22px;border-radius:5px;border:1px solid #55646e;display:inline-block}}
footer{{border:0;border-top:1px solid #262f36;color:#8b9aa4;font-size:11px}}
</style>
<header><b><i>●</i> Worship Presenter</b><span class="btn">+ Song</span><span class="btn">Import</span><span class="btn">PowerPoint</span><span class="sp"></span><span class="btn">Black screen (B)</span><span class="btn gold">▶ Present</span></header>
<aside id="l"><div class="search">Search songs…</div><h4>Songs</h4>{"".join(f'<div class="song{" on" if i==0 else ""}">{s}</div>' for i,s in enumerate(songs))}
<h4 style="margin:22px 0 4px">Today's service</h4><div class="song on">1. Sample song one</div><div class="song">2. Announcement</div><div class="song">3. Sample song three</div></aside>
<main><div class="top"><h2>Sample song one</h2><span class="btn">Edit</span>&nbsp;<span class="btn">+ Add to service</span></div>
<div class="grid">{card(1,"Verse 1")}{card(2,"Chorus",True)}{card(3,"Verse 2")}{card(4,"Chorus")}{card(5,"Verse 3")}{card(6,"Chorus")}</div></main>
<aside id="r"><div class="head"><h4>Now presenting</h4><span class="live">● Live · Chorus 2 of 6</span></div>
<div class="screen">{slide("big")}</div><div class="nav"><span class="btn">← Previous</span><span class="btn gold">Next →</span></div>
<div class="panel"><div class="head"><h4>Customise</h4><span style="color:#8b9aa4">Reset to default</span></div>
<div class="tabs"><i class="on">Text</i><i>Background</i><i>Layout</i><i>Themes</i></div>
{seg("Language",["Nepali top","English top","Nepali","English"],"Nepali top")}
{sl("Nepali size",62,"64")}{sl("English size",40,"36")}
{seg("Lines per slide",["1","2","3","4","5","6"],"3")}
<div class="row"><span>Font</span><div class="seg"><i style="text-align:left;padding-left:10px">Noto Sans Devanagari ▾</i></div><div class="seg" style="flex:0 0 70px"><i class="on"><b>B</b></i><i>S</i></div></div>
{seg("Alignment",["Left","Centre","Right"],"Centre")}
{sl("Line spacing",45,"1.4")}
<div class="row"><span>Colours</span>Nepali <i class="sw" style="background:#fff"></i>&nbsp; English <i class="sw" style="background:#ffd98a"></i></div>
</div></aside>
<footer>→ next · ← back · B black screen<span class="sp"></span>Developed by Pravesh · Built with Claude</footer>'''
open('mockup.html','w').write(html)
