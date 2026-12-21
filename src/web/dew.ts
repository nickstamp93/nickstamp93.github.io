import type { Project } from '../data/projects';

/** One small bead of dew, drawn once and stamped along the threads. */
export function beadSprite() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  // Water flips what is behind it: bright below, dark above.
  const body = g.createLinearGradient(0, 2, 0, 30);
  body.addColorStop(0, 'rgba(40,58,84,.75)'); body.addColorStop(0.55, 'rgba(170,190,210,.55)'); body.addColorStop(1, 'rgba(255,240,226,.98)');
  g.fillStyle = body; g.beginPath(); g.arc(16, 16, 14, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(11, 10, 3.6, 0, Math.PI * 2); g.fill();
  return c;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Bends an app icon through a drop of water: magnified in the middle, squeezed at the rim. */
export async function lens(project: Project, radius: number, dpr: number) {
  const img = new Image();
  await new Promise((done, fail) => {
    img.onload = done; img.onerror = fail;
    img.src = `/icons/${project.id}.webp`;
  });
  const S = 224;
  const flat = document.createElement('canvas');
  flat.width = flat.height = S;
  const f = flat.getContext('2d', { willReadFrequently: true })!;
  f.fillStyle = project.bg; f.fillRect(0, 0, S, S);
  f.drawImage(img, 0, 0, S, S);
  const src = f.getImageData(0, 0, S, S).data;

  const size = Math.ceil(radius * 2 * dpr);
  const out = document.createElement('canvas');
  out.width = out.height = size;
  const g = out.getContext('2d')!;
  const image = g.createImageData(size, size), px = image.data;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = ((x + 0.5) / size) * 2 - 1, v = ((y + 0.5) / size) * 2 - 1;
    const r = Math.hypot(u, v);
    if (r > 1) continue;
    const bend = 0.8 + 0.42 * r ** 5;
    const sx = Math.max(0, Math.min(S - 1.001, (u * bend * 0.5 + 0.5) * S));
    const sy = Math.max(0, Math.min(S - 1.001, (v * bend * 0.5 + 0.5) * S));
    const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0;
    const i = (y * size + x) * 4, p = (y0 * S + x0) * 4;
    const right = x0 < S - 1 ? 4 : 0, down = y0 < S - 1 ? S * 4 : 0;
    const shade = 1 - 0.55 * smooth(0.72, 1, r) - 0.22 * smooth(0.2, 1, r) * Math.max(0, -v);
    const glow = 90 * smooth(0.55, 0.92, r) * (1 - smooth(0.93, 1, r)) * Math.max(0, v * 0.8 + u * 0.35);
    for (let k = 0; k < 3; k++) {
      const top = src[p + k] * (1 - fx) + src[p + right + k] * fx;
      const low = src[p + down + k] * (1 - fx) + src[p + down + right + k] * fx;
      px[i + k] = (top * (1 - fy) + low * fy) * shade + glow;
    }
    px[i + 3] = 255 * (1 - smooth(1 - 2.4 / size, 1, r));
  }
  g.putImageData(image, 0, 0);
  // The sky, caught on the shoulder of the drop.
  g.translate(size / 2, size / 2);
  g.rotate(-0.72);
  const shine = g.createRadialGradient(0, -size * 0.35, 0, 0, -size * 0.35, size * 0.2);
  shine.addColorStop(0, 'rgba(255,255,255,.95)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = shine; g.scale(1.25, 0.72);
  g.beginPath(); g.arc(0, -size * 0.42, size * 0.24, 0, Math.PI * 2); g.fill();
  return out;
}
