// Pele da interface: madeira, pedra e couro desenhados por código (textura em ladrilho + moldura em 9 partes para border-image).
const PELE = (() => {
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), cl = v => Math.max(0, Math.min(1, v)), st = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
  const rnd = (() => { const T = new Float32Array(4096); let s = 7; for (let i = 0; i < 4096; i++) { s = s * 16807 % 2147483647; T[i] = s / 2147483647; } return (x, y) => T[(x * 73 + y * 179 + (x * y & 63)) & 4095]; })();
  // ruído que se repete a cada (px, py) células: o ladrilho não mostra emenda
  const ns = (x, y, px, py) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), m = (a, b) => rnd(((a % px) + px) % px, ((b % py) + py) % py); return (m(X, Y) * (1 - u) + m(X + 1, Y) * u) * (1 - v) + (m(X, Y + 1) * (1 - u) + m(X + 1, Y + 1) * u) * v; };
  const W = 256, H = 128;
  const TEX = { // cor em (x, y), com x de 0 a 256 e y de 0 a 128
    wood: (x, y, [a, b]) => { const u = x / W, v = y / H, w = ns(u * 3, v * 6, 3, 6) * 2.4 + ns(u * 7, v * 12, 7, 12) * .7, g = .5 + .5 * Math.sin((v * 7 + w) * 6.283), f = ns(u * 10, v * 90, 10, 90); return mix(a, b, cl(g * .5 + f * .55 - .05)); },
    stone: (x, y, [a, b]) => { const u = x / W, v = y / H, n = ns(u * 8, v * 4, 8, 4) * .5 + ns(u * 24, v * 12, 24, 12) * .3 + ns(u * 96, v * 48, 96, 48) * .28, c = Math.abs(ns(u * 6 + 3, v * 3, 6, 3) - .5); return mix(a, b, cl(n * 1.15 - .12)).map(q => q * (.8 + .2 * st(0, .035, c))); },
    leather: (x, y, [a, b]) => { const u = x / W, v = y / H, n = ns(u * 6, v * 3, 6, 3), p = Math.abs(ns(u * 52, v * 26, 52, 26) - .5) + Math.abs(ns(u * 70 + 9, v * 35, 70, 35) - .5) * .8; return mix(a, b, cl(n * .55 + st(.05, .5, p) * .55)); },
  };
  const canvas = (w, h, f) => { const px = Buffer.alloc(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = f(i, j), o = (j * w + i) * 4; for (let k = 0; k < 3; k++) px[o + k] = Math.max(0, Math.min(255, Math.round(q[k]))); px[o + 3] = Math.round((q[3] ?? 1) * 255); } return { w, h, px }; };
  const tile = (t, col) => canvas(W, H, (x, y) => TEX[t](x, y, col.map(rgb)));
  const N = 120, S = 40;
  function frame(t, col, trim) { // trim: cor do metal (cravos, cantoneiras, veio aceso)
    const C = col.map(rgb), M = rgb(trim), R = { wood: 9, stone: 17, leather: 13 }[t], rough = { wood: 3.2, stone: 7, leather: 1.4 }[t];
    return canvas(N, N, (x, y) => {
      if (x >= S && x < N - S && y >= S && y < N - S) return [0, 0, 0, 0];
      const low = 7, yy = Math.min(y, N - 1 - y), xx = Math.min(x, N - 1 - x), b = y > N / 2, Y = b ? yy - low : yy; // a borda de baixo tem espessura
      const cx = Math.max(0, R - xx), cy = Math.max(0, R - Y), wob = x > S && x < N - S ? 0 : (ns(x / 9, y / 9, 64, 64) - .5) * rough, d = (cx && cy ? R - Math.hypot(cx, cy) : Math.min(xx, Y)) + wob - 1.5, lip = b ? (cx && yy < R + low ? R - Math.hypot(cx, Math.max(0, R - yy)) : Math.min(xx, yy)) + wob - 1.5 : d; if (lip < 0) return [0, 0, 0, st(-1.4, 0, lip)];
      let c = TEX[t](x * 1.6, y * 1.1, C); if (d < 0) return [...c.map(q => q * .34), 1];
      const top = !b && Y <= xx, lit = top ? 1 : b && Y <= xx ? -1 : x < N / 2 ? .35 : -.4;
      if (t === 'wood') { c = c.map(q => q * (1 + lit * .42 * (1 - st(2, 9, d)))); const g = st(3.2, 0, Math.abs(d - 27)); c = c.map(q => q * (1 - g * .42)); const r = Math.hypot(xx - 15, Y - 14.5); if (r < 7) { const k = 1 - r / 7, h = st(4, 0, Math.hypot(x - (x < 60 ? 12.6 : N - 18.2), (b ? N - 1 - low - Y : Y) - (b ? N - 1 - low - 17 : 12))); c = mix(M.map(q => q * (.38 + k * .75)), [255, 250, 235], h * .75); } else if (r < 9.5) c = c.map(q => q * .5); }
      if (t === 'stone') { c = c.map(q => q * (1 + lit * .5 * (1 - st(2, 11, d)) + (ns(x / 4, y / 4, 64, 64) - .5) * .3 * (1 - st(4, 14, d)))); const g = st(2.6, 0, Math.abs(d - 23)); c = mix(c.map(q => q * (1 - g * .75)), M, g * .0 + st(1.3, 0, Math.abs(d - 23)) * .85); }
      if (t === 'leather') { c = c.map(q => q * (1 + lit * .3 * (1 - st(1, 8, d)))); const along = Y < xx ? x : y, dash = Math.abs((along % 13) - 6.5) < 4.2, g = st(2.2, .6, Math.abs(d - 17)); c = c.map(q => q * (1 - st(5, 0, Math.abs(d - 17)) * .3)); if (g > 0 && dash && xx + Y > 40) c = mix(c, [236, 206, 150], g); const k = xx + Y; if (k < 34) { const e = 34 - k, h = Math.hypot(xx - 11, Y - 11); c = M.map(q => q * (.62 + .5 * st(0, 5, e) + lit * .22 * (1 - st(0, 6, d)) + (ns(x / 5, y / 5, 64, 64) - .5) * .25)); if (h < 4.4) c = mix(c.map(q => q * .45), [255, 246, 220], st(3.4, 0, h)); } else if (k < 38) c = c.map(q => q * .5); }
      return [...c, 1];
    });
  }
  const K = {
    a: { t: 'wood', n: [0x3a2015, 0x7d5130], m: [0x8a4a12, 0xf0b04a], d: [0x4a1410, 0xb8452e], metal: [0x9aa0a8, 0x5a4030, 0xc0b0a0], ink: '#ffeed0', main: '#2f1504', sh: '0 1px 0 #1c0d06,0 2px 3px #1c0d06', msh: '0 1px 0 #ffe2a0' },
    b: { t: 'stone', n: [0x2e3440, 0x707a88], m: [0x3c3a3c, 0x8f8a82], d: [0x4a2224, 0x9a5a50], metal: [0x7ad8ff, 0xffb02e, 0xff6a4a], ink: '#f2f6fa', main: '#ffe2a0', sh: '0 1px 0 #10141c,0 2px 4px #10141c', msh: '0 0 9px #ff9a1e,0 1px 2px #1a0c02' },
    c: { t: 'leather', n: [0x2e1a18, 0x6a4034], m: [0x7a1014, 0xd03a2c], d: [0x26262c, 0x5a5a64], metal: [0xc08a48, 0xf0c45a, 0x9aa0a8], ink: '#fbe6c8', main: '#fff0cf', sh: '0 1px 0 #180a08,0 2px 3px #180a08', msh: '0 1px 0 #4a0608,0 2px 3px #3a0406' },
  };
  return { K, tile, frame };
})();
// Gera ui/*.png: node ferramentas/ui/pele.js [a madeira | b pedra | c couro]. O dono escolheu a pedra (26/12/2026).
const zlib = require('zlib'), fs = require('fs'), path = require('path');
const png = (w, h, rgba) => { const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; }), crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; }, ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), L = Buffer.alloc(4), C = Buffer.alloc(4); L.writeUInt32BE(d.length); C.writeUInt32BE(crc(b)); return Buffer.concat([L, b, C]); }, H = Buffer.alloc(13); H.writeUInt32BE(w, 0); H.writeUInt32BE(h, 4); H[8] = 8; H[9] = 6; const raw = Buffer.alloc(h * (w * 4 + 1)); for (let y = 0; y < h; y++) rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', H), ch('IDAT', zlib.deflateSync(raw, { level: 9 })), ch('IEND', Buffer.alloc(0))]); };
const q = PELE.K[process.argv[2] || 'b'], out = path.join(__dirname, '../../ui');
[['n', 0], ['m', 1], ['d', 2]].forEach(([k, i]) => { for (const [n, r] of [['laje-' + k, PELE.tile(q.t, q[k])], ['borda-' + k, PELE.frame(q.t, q[k], q.metal[i])]]) fs.writeFileSync(path.join(out, n + '.png'), png(r.w, r.h, r.px)); });
