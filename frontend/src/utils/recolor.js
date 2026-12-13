// Recoloration automatique d'une photo produit (vêtement posé sur un fond uni).
// 1. on repère le fond en partant des bords de l'image (remplissage par diffusion) ;
// 2. la plus grande zone restante est le vêtement ;
// 3. on remplace sa teinte par la couleur choisie en gardant les plis et les ombres (luminosité relative).
// Le résultat est mis en cache : chaque couleur n'est calculée qu'une fois.
import { useEffect, useState } from 'react';

const cache = new Map();

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}
function hslToRgb(h, s, l) {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}
const hexToHsl = (hex) => { const n = parseInt(hex.slice(1), 16); return rgbToHsl((n >> 16) & 255, (n >> 8) & 255, n & 255); };

export async function recolor(src, hex) {
  const key = src + '|' + hex;
  if (cache.has(key)) return cache.get(key);
  const job = (async () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight, N = W * H;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, W, H), a = data.data;

    // couleur du fond = médiane des pixels du bord
    const border = [];
    for (let i = 0; i < W; i++) border.push(i, (H - 1) * W + i);
    for (let j = 0; j < H; j++) border.push(j * W, j * W + W - 1);
    const med = (k) => border.map((i) => a[i * 4 + k]).sort((u, v) => u - v)[border.length >> 1];
    const bg = [med(0), med(1), med(2)];
    const dist = (i, c) => Math.abs(a[i * 4] - c[0]) + Math.abs(a[i * 4 + 1] - c[1]) + Math.abs(a[i * 4 + 2] - c[2]);

    // remplissage du fond depuis les bords
    const isBg = new Uint8Array(N);
    const stack = [];
    for (const i of border) if (!isBg[i] && dist(i, bg) < 70) { isBg[i] = 1; stack.push(i); }
    const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (stack.length) {
      const i = stack.pop(), x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const n = ny * W + nx;
        if (isBg[n]) continue;
        const near = [a[i * 4], a[i * 4 + 1], a[i * 4 + 2]];
        if (dist(n, bg) < 70 || (dist(n, near) < 9 && dist(n, bg) < 120)) { isBg[n] = 1; stack.push(n); }
      }
    }

    // plus grande zone restante = le vêtement
    const label = new Int32Array(N).fill(-1);
    let best = -1, bestSize = 0, id = 0;
    for (let s = 0; s < N; s++) {
      if (isBg[s] || label[s] >= 0) continue;
      let size = 0;
      const st = [s];
      label[s] = id;
      while (st.length) {
        const i = st.pop(); size++;
        const x = i % W, y = (i / W) | 0;
        for (const [dx, dy] of DIRS) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const n = ny * W + nx;
          if (!isBg[n] && label[n] < 0) { label[n] = id; st.push(n); }
        }
      }
      if (size > bestSize) { bestSize = size; best = id; }
      id++;
    }

    // nouvelle teinte, luminosité relative conservée
    let sum = 0;
    for (let i = 0; i < N; i++) if (label[i] === best) sum += rgbToHsl(a[i * 4], a[i * 4 + 1], a[i * 4 + 2])[2];
    const meanL = sum / Math.max(bestSize, 1);
    const [th, ts, tl] = hexToHsl(hex);
    for (let i = 0; i < N; i++) {
      if (label[i] !== best) continue;
      const l = rgbToHsl(a[i * 4], a[i * 4 + 1], a[i * 4 + 2])[2];
      // on ne touche pas aux reflets du fond (vêtement foncé) ni aux détails très sombres (vêtement clair)
      if (meanL < 0.4 && l > meanL + 0.35) continue;
      if (meanL > 0.6 && l < meanL - 0.45) continue;
      const nl = Math.min(0.97, Math.max(0.03, tl + (l - meanL) * 0.9));
      const [r, g, b] = hslToRgb(th, ts, nl);
      a[i * 4] = r; a[i * 4 + 1] = g; a[i * 4 + 2] = b;
    }
    ctx.putImageData(data, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.88);
  })();
  cache.set(key, job);
  job.catch(() => cache.delete(key));
  return job;
}

/** Renvoie l'image recolorée (ou null pendant le calcul / si désactivé). */
export function useRecolored(src, hex, enabled) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!enabled || !src || !hex) { setUrl(null); return; }
    let alive = true;
    setUrl(null);
    recolor(src, hex).then((u) => alive && setUrl(u)).catch(() => alive && setUrl(null));
    return () => { alive = false; };
  }, [src, hex, enabled]);
  return url;
}
