// Draws one slide into an element. The projector, the preview and the slide cards all use this, so they match.
(function () {
  const div = (c, p) => { const e = document.createElement('div'); e.className = c; if (p) p.append(e); return e; };
  function draw(root, s) {
    root.replaceChildren(); if (!s) return;
    const t = s.theme || {}, h = root.clientHeight, w = root.clientWidth, u = h / 720;
    root.style.background = s.blank ? '#000' : t.gradient ? `linear-gradient(160deg, ${t.bg}, ${t.bg2})` : t.bg;
    if (s.blank) return;
    if (t.image) {
      const pic = div('pic', root).style; pic.backgroundImage = `url(${t.image})`; pic.backgroundSize = t.fit || 'cover';
      div('shade', root).style.opacity = (t.dark ?? 45) / 100;
    }
    const box = div('box', root), txt = div('txt' + (s.fade ? ' fade' : ''), box);
    box.style.cssText = `width:${w * .92 * (t.width ?? 100) / 100}px;height:${h * .86}px;left:50%;top:${h * (.07 + (t.offset || 0) / 100)}px;`
      + `justify-content:${{ top: 'flex-start', middle: 'center', bottom: 'flex-end' }[t.valign] || 'center'}`;
    txt.style.cssText = `font-family:"${t.font}","Noto Sans Devanagari","Nirmala UI",system-ui,sans-serif;text-align:${t.align};color:${t.color};`
      + `line-height:${t.spacing};text-shadow:${t.shadow ? '0 .04em .18em rgba(0,0,0,.7)' : 'none'};--k:1`;
    const add = (text, en) => {
      const d = div(en ? 'en' : 'ne', txt); d.textContent = text.replace(/ +([।॥.,])/g, '\u00a0$1');
      d.style.fontSize = `calc(var(--k) * ${(en ? t.en : t.ne) * u}px)`;
      d.style.fontWeight = !en && t.bold ? 700 : 400; if (en) d.style.color = t.sub;
    };
    for (const l of s.lines) {
      if (l.small) add(l.text, true);
      else if (!l.roman || t.lang === 'ne') add(l.text, false);
      else if (t.lang === 'en') add(l.roman, true);
      else if (t.lang === 'en-ne') { add(l.roman, true); add(l.text, false); }
      else { add(l.text, false); add(l.roman, true); }
    }
    if (s.ref) { const r = div('ref', root); r.textContent = s.ref; r.style.cssText = `font-size:${22 * u}px;color:${t.sub};right:${30 * u}px;bottom:${14 * u}px`; }
    if (!h) return;
    // Keep the chosen size; shrink only when the slide would overflow.
    const fits = k => { txt.style.setProperty('--k', k); return txt.scrollWidth <= box.clientWidth && txt.offsetHeight <= box.clientHeight; };
    const best = () => { if (fits(1)) return 1; let a = .1, b = 1; for (let i = 0; i < 10; i++) { const m = (a + b) / 2; fits(m) ? a = m : b = m; } return a; };
    txt.style.whiteSpace = 'nowrap'; let k = best();
    if (k < .75) { txt.style.whiteSpace = 'normal'; k = Math.max(k, best()); }
    fits(k);
  }
  window.Stage = { draw };
})();
