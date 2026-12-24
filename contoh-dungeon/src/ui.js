// Potongan tampilan yang dipakai Level 2: teks per huruf, angka melayang, pengumuman.
export const $ = (id) => document.getElementById(id);
export function teksView(host) {
  const n = document.createElement('div'); n.className = 't'; host.append(n);
  return { box: host, n, spans: [], set(s) { this.spans = [...s].map((c) => { const e = document.createElement('span'); e.textContent = c === ' ' ? '·' : c; if (c === ' ') e.className = 'sp'; return e; }); n.replaceChildren(...this.spans); },
    tanda(i, ok) { const c = this.spans[i]?.classList; if (c) { c.toggle('bad', !ok); c.toggle('ok', ok); } }, cur(i) { this.spans.forEach((e, j) => e.classList.toggle('cur', j === i)); },
    goyang() { n.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 160 }); } };
}
export function kilas(el, ms) { el.getAnimations().forEach((q) => q.cancel()); el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: ms }); }
export function catat(text, ms = 2400) { $('note').textContent = text; kilas($('note'), ms); }
let pops, popI = 0; const xy = {};
export function pop(world, p, y, text, cls = '') {
  pops ??= Array.from({ length: 10 }, () => { const e = document.createElement('span'); $('pops').append(e); return e; });
  world.screen(p, y, xy); const e = pops[popI = (popI + 1) % 10], at = (d, s) => `translate(${xy.x}px, ${Math.max(90, xy.y) - d}px) translate(-50%, -50%) scale(${s})`; e.textContent = text; e.className = `pop ${cls}`;
  e.getAnimations().forEach((q) => q.cancel()); e.animate([{ transform: at(0, 0.4), opacity: 0 }, { transform: at(22, 1.25), opacity: 1, offset: 0.15 }, { transform: at(42, 1), opacity: 1, offset: 0.65 }, { transform: at(72, 0.9), opacity: 0 }], { duration: 950, easing: 'ease-out' });
}
