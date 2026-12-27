"use client";

import { useEffect, useRef } from "react";
import { backgroundShots } from "@/data/profile";
import { loadShots, SHOT_H, SHOT_W, type Shot } from "./shots";

// Halftone filmstrip: a printed dot screen with a slow wave rolling across it, and strips of
// project screens drifting sideways through it, printed in dots. Red parts of a screen print as
// red dots. Dots swell and turn red around the mouse (desktop only). The pattern scrolls slower
// than the page, new strips appear as you scroll, and it fades in once the entrance has finished.
const INK = "17,19,24";
const BG_LEVELS = 5;
const STYLE_BG = Array.from({ length: BG_LEVELS }, (_, b) => `rgba(${INK},${(0.055 + 0.05 * ((b + 0.5) / BG_LEVELS)).toFixed(3)})`);
const STYLE_SHOT = `rgba(${INK},0.15)`;
const STYLE_SHOT_RED = "rgba(215,48,26,0.34)";
const STYLE_BLOOM = "rgba(215,48,26,0.24)";

export default function HalftoneBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const root = document.documentElement;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const finePointer = window.matchMedia?.("(pointer: fine)").matches ?? false;

    let w = 0, h = 0, raf = 0, running = false, disposed = false;
    let shots: Shot[] = [];
    const target = { x: -9999, y: -9999, on: 0 };
    const bloom = { x: -9999, y: -9999, s: 0 };
    // Point lists per style: background levels, then shot ink, shot red, bloom
    const lists: number[][] = Array.from({ length: BG_LEVELS + 3 }, () => []);
    const styles = [...STYLE_BG, STYLE_SHOT, STYLE_SHOT_RED, STYLE_BLOOM];
    const SHOT_INK = BG_LEVELS, SHOT_RED = BG_LEVELS + 1, BLOOM = BG_LEVELS + 2;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      canvas!.width = Math.round(w * dpr); canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t: number) {
      const s = w < 640 ? 12 : 16;
      const scroll = window.scrollY * 0.35;
      const oy = -(scroll % s);
      // Filmstrip layout: two rows of screens per band; bands repeat down the page
      const period = Math.max(h * 0.95, 520);
      const cardH = Math.min(period * 0.32, w * 0.26);
      const cardW = cardH * 1.6;
      const P = cardW + cardH * 0.22;
      const rowTop = [period * 0.1, period * 0.56];
      const speed = Math.max(22, w * 0.02);
      const n = shots.length;

      bloom.x += (target.x - bloom.x) * 0.14;
      bloom.y += (target.y - bloom.y) * 0.14;
      bloom.s += (target.on - bloom.s) * 0.06;
      const R = s * 7, inv = 1 / (2 * R * R);
      lists.forEach((l) => (l.length = 0));

      for (let y = s / 2 + oy; y < h + s; y += s) {
        const wy = y + scroll;
        const band = Math.floor(wy / period);
        const py = wy - band * period;
        let row = -1;
        if (n && py >= rowTop[0] && py < rowTop[0] + cardH) row = 0;
        else if (n && py >= rowTop[1] && py < rowTop[1] + cardH) row = 1;
        const rowId = band * 2 + row;
        const A = row < 0 ? 0 : (rowId % 2 ? 1 : -1) * t * speed + rowId * 137;
        const v = row < 0 ? 0 : (py - rowTop[row]) / cardH;
        const sy = Math.min(SHOT_H - 1, Math.floor(v * SHOT_H));

        for (let x = s / 2; x < w; x += s) {
          const dx = x - bloom.x, dy = y - bloom.y;
          const g = bloom.s * Math.exp(-(dx * dx + dy * dy) * inv);
          if (row >= 0) {
            const xp = x - A;
            const k = Math.floor(xp / P);
            const fx = xp - k * P;
            if (fx < cardW) {
              const shot = shots[(((k + rowId * 3) % n) + n) % n];
              const i = sy * SHOT_W + Math.min(SHOT_W - 1, Math.floor((fx / cardW) * SHOT_W));
              const r = s * (0.06 + 0.36 * Math.pow(1 - shot.lum[i], 0.85)) * (1 + 0.3 * g);
              lists[shot.red[i] ? SHOT_RED : SHOT_INK].push(x, y, r);
              continue;
            }
          }
          const wave = 0.5 + 0.5 * Math.sin((x * 0.9 + wy) * 0.011 - t * 1.1);
          const r = s * (0.05 + 0.14 * wave * wave + 0.18 * g);
          if (r < 0.35) continue;
          lists[g > 0.5 ? BLOOM : Math.min(BG_LEVELS - 1, Math.floor(wave * BG_LEVELS))].push(x, y, r);
        }
      }

      ctx!.clearRect(0, 0, w, h);
      // Strongest behind the name, then quieter so it never competes with the reading text
      ctx!.globalAlpha = 0.8 - 0.4 * Math.min(1, window.scrollY / (h * 0.6));
      lists.forEach((pts, li) => {
        if (!pts.length) return;
        ctx!.fillStyle = styles[li];
        ctx!.beginPath();
        for (let k = 0; k < pts.length; k += 3) {
          ctx!.moveTo(pts[k] + pts[k + 2], pts[k + 1]);
          ctx!.arc(pts[k], pts[k + 1], pts[k + 2], 0, Math.PI * 2);
        }
        ctx!.fill();
      });
    }

    const frame = (now: number) => { draw(now / 1000); raf = requestAnimationFrame(frame); };
    const start = () => { if (running || reduce || document.hidden || disposed) return; running = true; raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    const onMove = (e: PointerEvent) => { target.x = e.clientX; target.y = e.clientY; target.on = 1; };
    const onLeave = (e: MouseEvent) => { if (!e.relatedTarget) target.on = 0; };
    const onResize = () => { resize(); if (!running) draw(4); };
    const onScrollStill = () => { if (!running) draw(4); };
    const onVisibility = () => { if (document.hidden) stop(); else if (!busy()) start(); };

    resize();
    const font = getComputedStyle(document.body).fontFamily || "Arial, sans-serif";
    const fontsReady = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2000))]);
    fontsReady.then(() => {
      if (disposed) return;
      shots = loadShots(backgroundShots, font, () => { if (!running) draw(4); });
      draw(4);
    });
    draw(4);

    if (finePointer) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("mouseout", onLeave);
    }
    window.addEventListener("resize", onResize);
    if (reduce) window.addEventListener("scroll", onScrollStill, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    // Wait for the entrance to finish, then fade in and start.
    // Only touch the class when it actually changes: even a no-op classList.remove rewrites the
    // attribute, which would re-trigger this observer forever.
    const busy = () => root.classList.contains("entrance-playing") || root.classList.contains("entrance-pending");
    const reveal = () => { root.classList.add("bg-on"); start(); };
    const mo = new MutationObserver(() => {
      const on = root.classList.contains("bg-on");
      if (busy()) { if (on) root.classList.remove("bg-on"); stop(); }
      else if (!on) reveal();
    });
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    if (!busy()) reveal();

    return () => {
      disposed = true;
      stop();
      mo.disconnect();
      root.classList.remove("bg-on");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onLeave);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScrollStill);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="bg-halftone" aria-hidden="true" />;
}
