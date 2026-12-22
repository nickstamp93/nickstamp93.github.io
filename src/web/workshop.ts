import { allCaught, read } from './collection';
import { Silk } from './silk';
import { sound } from './sound';
import { Spider } from './spider';

const $ = <T extends Element = HTMLElement>(q: string) => document.querySelector<T>(q)!;
if (!allCaught()) { $('#shop-open').hidden = true; $('#shop-locked').hidden = false; } else {
  const canvas = $<HTMLCanvasElement>('#bench'), ctx = canvas.getContext('2d')!, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const dial = (id: string) => Number($<HTMLInputElement>(`#dial-${id}`).value);
  let w = 0, h = 0, silk: Silk, spider: Spider, node = -1, time = 0, last = 0, seen = true;
  const dpr = Math.min(2, devicePixelRatio || 1);

  const build = () => {
    w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr;
    // An even count keeps the outline tidy at the seam.
    silk = new Silk(Math.min(w * 0.4, h * 0.62), Math.min(h * 0.36, w * 0.6), Math.round(dial('spokes')));
    if (spider) spider.moveTo(silk, { x: 0, y: 0 }); else spider = new Spider(silk, { x: 0, y: 0 });
    spider.yarn = read<number>('no-spiders', 0) === 1; spider.size = w < 760 ? 0.8 : 1.15;
    tune();
  };
  const tune = () => { silk.tension = dial('tension'); silk.damping = dial('damping') / 10; silk.wind = calm.matches ? 0 : 1; spider.reach = dial('legs') / 100; spider.still = calm.matches; };
  const at = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left - w / 2, y: e.clientY - b.top - h / 2 }; };

  const frame = (now: number) => {
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016); last = now; time += dt;
    if (seen && !document.hidden) {
      spider.walk(dt, Math.PI / 2); silk.step(dt, time); spider.update(dt);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.translate(w / 2, h / 2);
      const { px, py, hub, n, m } = silk;
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(214,222,208,.55)'; ctx.beginPath();
      for (let i = 0; i < n; i++) { ctx.moveTo(px[hub], py[hub]); for (let j = 0; j <= m; j++) ctx.lineTo(px[silk.id(i, j)], py[silk.id(i, j)]); }
      for (const s of silk.spiral) { ctx.moveTo(px[s.a], py[s.a]); ctx.lineTo(px[s.b], py[s.b]); }
      ctx.stroke();
      // The lid is off: every crossing shows how far it is from rest.
      for (let k = 0; k < silk.count; k++) {
        const d = Math.min(1, Math.hypot(silk.dx[k], silk.dy[k]) / 24);
        if (d < 0.04) continue;
        ctx.fillStyle = `rgba(255,${Math.round(210 - d * 140)},${Math.round(150 - d * 110)},${0.35 + d * 0.65})`;
        ctx.beginPath(); ctx.arc(px[k], py[k], 1.5 + d * 4.5, 0, 7); ctx.fill();
      }
      spider.draw(ctx);
    }
    requestAnimationFrame(frame);
  };
  canvas.addEventListener('pointerdown', (e) => { const p = at(e), n = silk.nearest(p.x, p.y); if (n.distance < 70) { node = n.node; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', (e) => { const p = at(e); if (node >= 0 && !calm.matches) silk.grab(node, p.x, p.y); else spider.look = p; });
  const drop = () => { if (node < 0) return; silk.release(); spider.go(silk.rx[node], silk.ry[node]); sound.pluck(node % 14, 1); node = -1; };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  const form = $<HTMLFormElement>('.dials');
  form.addEventListener('input', (e) => { if ((e.target as HTMLElement).id === 'dial-spokes') build(); else { tune(); spider.plant(); } });
  form.addEventListener('reset', () => setTimeout(build));
  addEventListener('resize', build);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(canvas);
  build(); requestAnimationFrame(frame);
}
