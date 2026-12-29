import React, { useEffect, useRef } from 'react';
import { isLowPowerDevice, whenIdleAfterLoad } from '../lib/device';
import { isSnowOn } from '../lib/offer';

interface Flake {
  x: number;
  y: number;
  r: number;
  /** Fall speed, px per second */
  v: number;
  /** Phase of the sideways sway */
  phase: number;
  /** Extra speed from being pushed away by the pointer */
  dx: number;
  dy: number;
}

const FAR = -999;
const PUSH_RADIUS = 130;
const random = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Light snow over the page. It never takes clicks and is hidden from screen readers.
 * The offer banner and cards sit above it (z-index in index.css), so no flake covers a price.
 */
export const Snow: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !isSnowOn()) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    // White flakes over these, grey-blue flakes everywhere else
    const darkBands = Array.from(document.querySelectorAll('#home, #offers, section.bg-brand, footer'));
    // Slow devices draw every second frame: at this speed the eye does not notice
    const minFrame = isLowPowerDevice() ? 30 : 0;
    let bands: { top: number; bottom: number }[] = [];
    let bandsReadAt = 0;
    let flakes: Flake[] = [];
    let W = 0;
    let H = 0;
    let frame = 0;
    let last = 0;
    let px = FAR;
    let py = FAR;
    let wind = 0;

    const newFlake = (y: number): Flake => ({
      x: random(0, W), y, r: random(1.4, 3.8), v: random(16, 38), phase: random(0, 6.3), dx: 0, dy: 0,
    });

    /** Where the dark sections are on the page. Reading this is slow, so it is done a few times a second, not every frame. */
    const readBands = (time: number) => {
      bandsReadAt = time;
      bands = darkBands.map((el) => {
        const box = el.getBoundingClientRect();
        return { top: box.top + window.scrollY, bottom: box.bottom + window.scrollY };
      });
    };

    const resize = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      // Soft dots do not need a phone's full pixel density
      const scale = W < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * scale;
      canvas.height = H * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const count = W < 768 ? 15 : 40;
      while (flakes.length < count) flakes.push(newFlake(random(0, H)));
      flakes.length = count;
    };

    const draw = (time: number) => {
      if (!isSnowOn()) return update();
      if (time - last < minFrame) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const s = Math.min((time - last) / 1000, 0.05);
      last = time;
      wind *= 0.97;
      ctx.clearRect(0, 0, W, H);
      if (time - bandsReadAt > 400) readBands(time);
      const scrolled = window.scrollY;

      for (const f of flakes) {
        const ax = f.x - px;
        const ay = f.y - py;
        const distance = Math.hypot(ax, ay);
        if (distance > 0 && distance < PUSH_RADIUS) {
          const push = (PUSH_RADIUS - distance) * 7 * s;
          f.dx += (ax / distance) * push;
          f.dy += (ay / distance) * push;
        }
        f.dx *= 0.95;
        f.dy *= 0.95;
        f.x += (Math.sin(time / 1700 + f.phase) * 9 + (wind * f.r) / 3 + f.dx) * s;
        f.y += (f.v + f.dy) * s;
        if (f.y > H + 6) Object.assign(f, newFlake(-6));
        if (f.x < -6) f.x = W + 6;
        else if (f.x > W + 6) f.x = -6;

        const onDark = bands.some((b) => f.y + scrolled > b.top && f.y + scrolled < b.bottom);
        ctx.fillStyle = onDark ? `rgba(255,255,255,${0.3 + f.r * 0.12})` : `rgba(112,140,176,${0.22 + f.r * 0.1})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.3);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    /** Starts or stops the snow to match the settings, the date, the tab and the visitor's motion choice. */
    const update = () => {
      cancelAnimationFrame(frame);
      const on = isSnowOn() && !still.matches;
      canvas.style.display = on ? '' : 'none';
      if (!on || document.hidden) return;
      if (W !== canvas.clientWidth || H !== canvas.clientHeight) resize();
      last = performance.now();
      readBands(last);
      frame = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      if (px !== FAR) wind = Math.max(-60, Math.min(60, wind + (e.clientX - px) * 0.35));
      px = e.clientX;
      py = e.clientY;
    };
    const onDown = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
    };
    const onGone = () => {
      px = FAR;
      py = FAR;
    };
    const onUp = (e: PointerEvent) => e.pointerType !== 'mouse' && onGone();

    const listeners = new AbortController();
    const passive = { passive: true, signal: listeners.signal };
    const cancelStart = whenIdleAfterLoad(() => {
      window.addEventListener('pointermove', onMove, passive);
      window.addEventListener('pointerdown', onDown, passive);
      window.addEventListener('pointerup', onUp, passive);
      window.addEventListener('pointercancel', onGone, passive);
      document.documentElement.addEventListener('pointerleave', onGone, passive);
      window.addEventListener('resize', resize, passive);
      document.addEventListener('visibilitychange', update, passive);
      still.addEventListener('change', update, passive);
      update();
    });

    return () => {
      cancelStart();
      listeners.abort();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={ref} className="snow" style={{ display: 'none' }} aria-hidden="true" />;
};
