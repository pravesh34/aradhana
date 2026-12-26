let last = null;
const draw = () => Stage.draw(document.getElementById('stage'), last);
api.onSlide(s => { last = s; draw(); });
addEventListener('resize', () => { if (last) { last.fade = false; draw(); } });
addEventListener('keydown', e => api.key(e.key));
