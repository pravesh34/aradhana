const Pptx = require('pptxgenjs');
// 16:9 deck matching the projector theme. Sizes are set for a 720-pixel-high screen, which is 540 points.
module.exports = async ({ slides, theme: t }, file) => {
  const p = new Pptx(); p.layout = 'LAYOUT_WIDE';
  const hex = c => c.replace('#', '');
  for (const s of slides) {
    const page = p.addSlide(), runs = [];
    page.background = t.image ? { data: t.image } : { color: hex(t.bg) };
    if (t.image && t.dark) page.addShape('rect', { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: '000000', transparency: 100 - t.dark } });
    for (const l of s.lines) {
      const ne = { text: l.text, en: false }, en = { text: l.roman, en: true };
      runs.push(...(!l.roman || t.lang === 'ne' ? [ne] : t.lang === 'en' ? [en] : t.lang === 'en-ne' ? [en, ne] : [ne, en]));
    }
    const w = 12.27 * t.width / 100, pt = r => (r.en ? t.en : t.ne) * .75;
    const high = runs.reduce((h, r) => h + Math.ceil(r.text.length * pt(r) * .55 / 72 / w) * pt(r) * t.spacing * .9 / 72, 0), k = Math.min(1, 6.2 / (high || 1));   // keep it on the slide
    page.addText(runs.map((r, i) => ({ text: r.text, options: { fontSize: Math.round(pt(r) * k), bold: !r.en && t.bold, color: hex(r.en ? t.sub : t.color), breakLine: i < runs.length - 1 } })),
      { x: (13.333 - w) / 2, y: Math.max(0, .45 + 7.5 * t.offset / 100), w, h: 6.5, align: t.align, valign: t.valign, fontFace: t.font, fit: 'shrink' });
    if (s.ref) page.addText(s.ref, { x: 6.3, y: 6.95, w: 6.8, h: .45, align: 'right', fontSize: 16, color: hex(t.sub) });
  }
  await p.writeFile({ fileName: file });
};
