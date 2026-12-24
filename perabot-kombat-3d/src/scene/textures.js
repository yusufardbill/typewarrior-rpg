// CanvasTexture dibuat sekali lalu di-cache. Tidak ada gambar yang diunduh.
import * as THREE from 'three';

const cache = new Map();

function make(key, w, h, draw, repeat) {
  let tex = cache.get(key);
  if (tex) return tex;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  cache.set(key, tex);
  return tex;
}

const speckle = (g, w, h, n, color, size = 2) => {
  g.fillStyle = color;
  for (let i = 0; i < n; i++) g.fillRect(Math.random() * w, Math.random() * h, Math.random() * size + 0.5, Math.random() * size + 0.5);
};

const crackLine = (g, x, y, segs, dx, dy) => {
  g.beginPath(); g.moveTo(x, y);
  for (let i = 0; i < segs; i++) { x += dx + (Math.random() - 0.5) * 26; y += dy + (Math.random() - 0.5) * 12; g.lineTo(x, y); }
  g.stroke();
};

export const textures = {
  floor: () => make('floor', 256, 256, (g, w, h) => {
    const t = w / 2;
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      g.fillStyle = (x + y) % 2 ? '#a68f78' : '#d6c4aa';
      g.fillRect(x * t, y * t, t, t);
      g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3; g.strokeRect(x * t + 5, y * t + 5, t - 10, t - 10);
    }
    speckle(g, w, h, 260, 'rgba(70,45,25,.1)');
    g.strokeStyle = '#7d6854'; g.lineWidth = 4;
    g.strokeRect(0, 0, w, h);
    g.beginPath(); g.moveTo(t, 0); g.lineTo(t, h); g.moveTo(0, t); g.lineTo(w, t); g.stroke();
  }, [8, 8]),

  wood: () => make('wood', 256, 256, (g, w, h) => {
    g.fillStyle = '#8a5530'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = `rgba(${i % 3 ? '56,28,12' : '196,134,82'},${0.1 + Math.random() * 0.16})`;
      g.lineWidth = 1 + Math.random() * 2.5;
      const y = Math.random() * h;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 9, w * 0.7, y - 9, w, y); g.stroke();
    }
  }),

  carpet: () => make('carpet', 512, 512, (g, w, h) => {
    g.fillStyle = '#7c2b2b'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e0a94f'; g.lineWidth = 12; g.strokeRect(24, 24, w - 48, h - 48);
    g.lineWidth = 4; g.strokeRect(46, 46, w - 92, h - 92);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const cx = 103 + x * 102, cy = 103 + y * 102;
      g.fillStyle = (x + y) % 2 ? '#e0a94f' : '#2f5a5e';
      g.beginPath(); g.moveTo(cx, cy - 34); g.lineTo(cx + 34, cy); g.lineTo(cx, cy + 34); g.lineTo(cx - 34, cy); g.fill();
      g.fillStyle = '#7c2b2b'; g.fillRect(cx - 7, cy - 7, 14, 14);
    }
    speckle(g, w, h, 2600, 'rgba(0,0,0,.14)', 3);
  }),

  backsplash: () => make('backsplash', 256, 128, (g, w, h) => {
    g.fillStyle = '#c9b79c'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = -1; x < 5; x++) {
      const v = 200 + Math.random() * 22;
      g.fillStyle = `rgb(${v - 74},${v - 38},${v - 42})`;
      g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28);
    }
  }, [8, 1]),

  crack: () => make('crack', 512, 256, (g, w, h) => {
    g.fillStyle = '#efe0c2'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 380, 'rgba(120,80,40,.16)', 3);
    g.strokeStyle = '#6e4a2c'; g.lineWidth = 3; g.lineJoin = 'round';
    crackLine(g, 190, 0, 6, 9, 26); g.lineWidth = 2; crackLine(g, 215, 80, 4, 22, 12); crackLine(g, 420, 0, 4, -8, 22);
    g.fillStyle = '#b4573a'; g.fillRect(0, h - 34, w, 14);
  }),

  laptop: () => make('laptop', 256, 160, (g, w, h) => {
    g.fillStyle = '#0b1620'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#17303c'; g.fillRect(0, 0, w, 15);
    ['#ff6b57', '#ffc14f', '#5fd38a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(11 + i * 13, 7.5, 4, 0, 7); g.fill(); });
    const colors = ['#55e6b1', '#5db7ff', '#cfe8f5', '#ffc14f'];
    for (let y = 0; y < 11; y++) {
      let x = 10 + (y % 4) * 10;
      for (let i = 0; i < 2 + (y % 3); i++) {
        const len = 16 + ((y * 37 + i * 53) % 46);
        g.fillStyle = colors[(y + i) % 4]; g.fillRect(x, 25 + y * 12, len, 5); x += len + 7;
      }
    }
  }),

  stickers: () => make('stickers', 256, 512, (g, w, h) => {
    g.fillStyle = '#e4f1f7'; g.fillRect(0, 0, w, h);
    const sticker = (x, y, r, c, rot, ww, hh) => {
      g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#fff';
      if (ww) { g.fillRect(-ww / 2 - 4, -hh / 2 - 4, ww + 8, hh + 8); g.fillStyle = c; g.fillRect(-ww / 2, -hh / 2, ww, hh); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-ww / 2 + 7, -4, ww - 14, 4); g.fillRect(-ww / 2 + 7, 4, ww - 28, 4); }
      else { g.beginPath(); g.arc(0, 0, r + 4, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(-r / 3, -r / 3, r / 4, 0, 7); g.fill(); }
      g.restore();
    };
    sticker(64, 235, 23, '#ff6b57', 0); sticker(178, 270, 0, '#ffc14f', 0.16, 62, 42); sticker(76, 330, 0, '#5fb4ff', -0.12, 56, 40);
    sticker(186, 372, 21, '#5fd38a', 0); sticker(92, 432, 17, '#c08bff', 0); sticker(182, 452, 0, '#ff9ec4', -0.2, 50, 34); sticker(196, 58, 15, '#ffc14f', 0);
  }),

  flowers: () => make('flowers', 512, 128, (g, w, h) => {
    g.fillStyle = '#f7ead2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d98a6a'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(0, 104); g.lineTo(w, 104); g.stroke();
    for (let i = 0; i < 8; i++) {
      const x = 32 + i * 64, y = 58 + (i % 2) * 12;
      g.fillStyle = i % 2 ? '#e07a5f' : '#e8a55c';
      for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 0, 7); g.fill(); }
      g.fillStyle = '#fff6df'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
    }
  }),

  sponge: () => make('sponge', 256, 128, (g, w, h) => {
    g.fillStyle = '#f2c832'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 85; i++) {
      g.fillStyle = i % 3 ? 'rgba(178,126,12,.62)' : 'rgba(255,238,150,.65)';
      g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 2 + Math.random() * 7, 2 + Math.random() * 5, Math.random() * 3, 0, 7); g.fill();
    }
  }),

  scour: () => make('scour', 128, 128, (g, w, h) => {
    g.fillStyle = '#2f7d4a'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 900, 'rgba(12,50,28,.5)', 4); speckle(g, w, h, 500, 'rgba(150,226,160,.35)', 3);
  }),

  night: () => make('night', 256, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#101c42'); grad.addColorStop(1, '#3a5fa8');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    speckle(g, w, h * 0.7, 70, 'rgba(255,255,255,.85)', 2);
    g.fillStyle = '#f6f1d8'; g.beginPath(); g.arc(178, 74, 29, 0, 7); g.fill();
    g.fillStyle = '#16244f'; g.beginPath(); g.arc(165, 66, 26, 0, 7); g.fill();
    g.fillStyle = '#0b1330';
    [[0, 180, 60], [55, 160, 45], [98, 195, 60], [150, 170, 50], [198, 188, 58]].forEach(([x, y, ww]) => g.fillRect(x, y, ww, h));
    g.fillStyle = '#ffce73'; [[12, 196], [66, 178], [82, 200], [112, 212], [163, 186], [212, 206]].forEach(([x, y]) => g.fillRect(x, y, 7, 9));
  }),

  glow: () => make('glow', 128, 128, (g, w) => {
    const r = w / 2, grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, 'rgba(255,255,255,.7)'); grad.addColorStop(0.55, 'rgba(255,255,255,.22)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, w, w);
  }),
};

export function disposeTextures() {
  for (const t of cache.values()) t.dispose();
  cache.clear();
}
