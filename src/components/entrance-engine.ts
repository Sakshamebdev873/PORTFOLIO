// The entrance: 120 BPM, one event per beat, 13 beats. One red square carries every
// scene and lands as the full stop in the name. Every style is a pure function of
// time inside seek(t); the clock only decides which t to draw.

type Rect = { x: number; y: number; w: number; h: number };
type Part = { m: HTMLDivElement; tx: HTMLDivElement; s: HTMLSpanElement };
type Word = { text: string; in: number; out: number; i: number; h: number; parts: Part[]; blur: SVGFEGaussianBlurElement };
type AudioHandle = { ctx: AudioContext; delay: number };

const BPM = 120;
const B = 60 / BPM;
const END = 13 * B;
const DT = 1 / 240;
// Beat on which each of the five words enters and leaves.
const WORD_BEATS: [number, number][] = [[1, 2.5], [2.5, 4], [4, 5], [5, 6], [6, 7]];

// ---- Easing as functions of time ----
const expo = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : (1 - Math.pow(2, -10 * x)) / (1 - Math.pow(2, -10)));
const expoD = (dt: number, dur: number) => expo(dt / dur);
function spring(dt: number, f = 2.6, z = 0.8) {
  if (dt <= 0) return 0;
  const w = 2 * Math.PI * f;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * dt) * (Math.cos(wd * dt) + ((z * w) / wd) * Math.sin(wd * dt));
}
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const lerpRect = (a: Rect, b: Rect, p: number): Rect => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });
const rectOf = (el: Element): Rect => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
const inOff = (t: number, start: number, dur = 0.38) => 1.1 * (1 - expoD(t - start, dur)); // 1.1 = hidden below its mask
const ty = (off: number) => `translate3d(0,${(off * 100).toFixed(3)}%,0)`;


export function startEntrance(wordsText: string[]): () => void {
  const root = document.documentElement;
  const get = <T extends Element = HTMLElement>(id: string) => document.getElementById(id) as unknown as T | null;

  const stage = get("stage"), dot = get("dot"), layerA = get("layerA"), layerB = get("layerB");
  const fx = get<SVGSVGElement>("fx");
  const skipBtn = get<HTMLButtonElement>("skip"), replayBtn = get<HTMLButtonElement>("replay"), soundBtn = get<HTMLButtonElement>("sound");
  const P = {
    hdr: get("hdr"), hrule: get("hrule"), l1: get("l1"), l2: get("l2"), slot: get("heroSlot"),
    irule: get("irule"), ilab: get("ilab"), ip: get("ip"), whead: get("whead"), wcols: get("wcols"),
  };
  const rows = Array.from(document.querySelectorAll<HTMLElement>(".rmask > .row-item"));
  const later = Array.from(document.querySelectorAll<HTMLElement>("[data-later]"));

  const ready = stage && dot && layerA && layerB && fx && skipBtn && replayBtn && soundBtn && Object.values(P).every(Boolean);
  if (!ready || wordsText.length < WORD_BEATS.length) {
    root.classList.remove("entrance-pending");
    return () => {};
  }
  const p = P as { [K in keyof typeof P]: HTMLElement };

  // ---- Build the words and blur filters ----
  const NS = "http://www.w3.org/2000/svg";
  function mkBlur(id: string, ext: number) {
    const f = document.createElementNS(NS, "filter");
    f.setAttribute("id", id);
    f.setAttribute("x", `${-ext}%`); f.setAttribute("y", `${-ext}%`);
    f.setAttribute("width", `${100 + 2 * ext}%`); f.setAttribute("height", `${100 + 2 * ext}%`);
    f.setAttribute("color-interpolation-filters", "sRGB");
    const g = document.createElementNS(NS, "feGaussianBlur");
    g.setAttribute("stdDeviation", "0 0");
    f.appendChild(g); fx!.appendChild(f);
    return g;
  }
  const setBlur = (g: SVGFEGaussianBlurElement, sx: number, sy: number) => g.setAttribute("stdDeviation", `${sx.toFixed(2)} ${sy.toFixed(2)}`);
  const dotBlur = mkBlur("fdot", 300);
  const lineBlurs = [mkBlur("fl1", 40), mkBlur("fl2", 40)];
  const W: Word[] = WORD_BEATS.map(([bin, bout], i) => {
    const parts = [layerA, layerB].map((layer) => {
      const m = document.createElement("div"); m.className = "wmask";
      const tx = document.createElement("div"); tx.className = "wtext"; tx.textContent = wordsText[i];
      const s = document.createElement("span"); s.className = "wslot";
      tx.appendChild(s); m.appendChild(tx); layer!.appendChild(m);
      return { m, tx, s };
    });
    return { text: wordsText[i], in: bin * B, out: bout * B, i, h: 0, parts, blur: mkBlur(`fw${i}`, 40) };
  });
  const animated = [p.hdr, p.hrule, p.l1, p.l2, p.irule, p.ilab, p.ip, p.whead, p.wcols, ...rows];

  // ---- Layout: measured once per size, never per frame ----
  let L: { vw: number; vh: number; slots: Rect[]; hero: Rect; center: Rect; center2: Rect; iruleOrigin: number; lineH: number } | null = null;
  function layout() {
    stage!.hidden = false; // a hidden stage measures as 0; on replay it is still hidden from the last run
    const vw = window.innerWidth, vh = window.innerHeight;
    const F0 = Math.min(vw * 0.21, vh * 0.34);
    const slots: Rect[] = [];
    W.forEach((w) => {
      const a = w.parts[0];
      w.parts.forEach((pt) => { pt.m.style.width = ""; pt.m.style.left = "0px"; pt.tx.style.transform = "none"; pt.tx.style.fontSize = `${F0}px`; });
      let wd = a.tx.offsetWidth;
      const maxW = vw * 0.88;
      if (wd > maxW) { const F = (F0 * maxW) / wd; w.parts.forEach((pt) => { pt.tx.style.fontSize = `${F}px`; }); wd = a.tx.offsetWidth; }
      w.h = a.tx.offsetHeight;
      const left = (vw - wd) / 2, top = vh / 2 - w.h / 2;
      w.parts.forEach((pt) => Object.assign(pt.m.style, { left: `${left}px`, top: `${top}px`, width: `${Math.ceil(wd + 2)}px`, height: `${w.h}px` }));
      slots.push(rectOf(a.s));
    });
    animated.forEach((el) => { el.style.transform = "none"; el.style.filter = "none"; });
    const hero = rectOf(p.slot), ir = rectOf(p.irule);
    const d0 = slots[0].w, D2 = Math.min(vw, vh) * 0.16;
    L = {
      vw, vh, slots, hero,
      center: { x: vw / 2 - d0 / 2, y: vh / 2 - d0 / 2, w: d0, h: d0 },
      center2: { x: vw / 2 - D2 / 2, y: vh / 2 - D2 / 2, w: D2, h: D2 },
      iruleOrigin: hero.x + hero.w / 2 - ir.x,
      lineH: p.l1.offsetHeight,
    };
  }

  // ---- Pure functions of time ----
  function wordOff(w: Word, t: number) {
    const a = t - w.in, b = t - w.out;
    if (a < 0) return 1.1;
    let y = 1.1 * (1 - expoD(a, 0.3));
    if (b > 0) y -= 1.1 * expoD(b, 0.3);
    return y;
  }
  function dotRect(t: number): Rect {
    const l = L!;
    const keys: { t: number; r: Rect; e: "s" | "x"; d?: number }[] = [
      { t: 1 * B, r: l.slots[0], e: "s" },                                   // steps aside for word 1
      { t: 2 * B, r: { x: 0, y: 0, w: l.vw, h: l.vh }, e: "x", d: 0.34 },     // floods the screen
      { t: 3 * B, r: l.slots[1], e: "x", d: 0.36 },                           // shrinks into the next full stop
      { t: 4 * B, r: l.slots[2], e: "s" },
      { t: 5 * B, r: l.slots[3], e: "s" },
      { t: 6 * B, r: l.slots[4], e: "s" },
      { t: 7 * B, r: l.center2, e: "s" },                                     // alone, bigger
      { t: 8 * B, r: l.hero, e: "x", d: 0.42 },                               // lands in the name
    ];
    const s = spring(t, 3, 0.8), c = l.center;
    let r: Rect = { x: c.x + (c.w * (1 - s)) / 2, y: c.y + (c.h * (1 - s)) / 2, w: c.w * s, h: c.h * s };
    for (const k of keys) {
      if (t < k.t) break;
      r = lerpRect(r, k.r, k.e === "s" ? spring(t - k.t) : expoD(t - k.t, k.d!));
    }
    return r;
  }

  function seek(time: number) {
    if (!L) return;
    let t = time;
    const done = t >= END;
    stage!.hidden = done;
    p.slot.classList.toggle("on", done);
    later.forEach((el) => { el.style.visibility = done ? "" : "hidden"; });

    if (!done) {
      W.forEach((w) => {
        const off = wordOff(w, t);
        const v = ((off - wordOff(w, t - DT)) * w.h) / DT;
        const vis = t >= w.in && off > -1.1;
        const sy = Math.min(Math.abs(v) * 0.006, 22);
        setBlur(w.blur, 0, sy);
        w.parts.forEach((pt) => {
          pt.m.style.visibility = vis ? "visible" : "hidden";
          pt.tx.style.transform = ty(off);
          pt.tx.style.filter = sy > 0.3 ? `url(#fw${w.i})` : "none";
        });
      });
      const r = t < 0 ? { x: 0, y: 0, w: 0, h: 0 } : dotRect(t);
      const r0 = t - DT < 0 ? r : dotRect(t - DT);
      const vx = (r.x + r.w / 2 - (r0.x + r0.w / 2)) / DT, vy = (r.y + r.h / 2 - (r0.y + r0.h / 2)) / DT;
      dot!.style.visibility = r.w > 0.5 ? "visible" : "hidden";
      dot!.style.width = `${r.w}px`; dot!.style.height = `${r.h}px`;
      dot!.style.transform = `translate3d(${r.x}px,${r.y}px,0)`;
      const small = r.w < 320;
      const bx = small ? Math.min(Math.abs(vx) * 0.008, 36) : 0, by = small ? Math.min(Math.abs(vy) * 0.008, 36) : 0;
      setBlur(dotBlur, bx, by);
      dot!.style.filter = bx > 0.3 || by > 0.3 ? "url(#fdot)" : "none";
      layerB!.style.clipPath = `inset(${r.y}px ${L.vw - r.x - r.w}px ${L.vh - r.y - r.h}px ${r.x}px)`;
    }

    // Page: rises out of masks on the last beats, fully settled once done.
    if (done) t = 1e3;
    ([[p.l1, 8 * B], [p.l2, 8 * B + 0.0625]] as const).forEach(([el, st], k) => {
      const off = inOff(t, st, 0.42);
      const v = ((off - inOff(t - DT, st, 0.42)) * L!.lineH) / DT;
      const sy = Math.min(Math.abs(v) * 0.006, 18);
      setBlur(lineBlurs[k], 0, sy);
      el.style.transform = ty(off);
      el.style.filter = sy > 0.3 ? `url(#fl${k + 1})` : "none";
    });
    p.hdr.style.transform = ty(-inOff(t, 9 * B));
    p.hrule.style.transform = `scaleX(${expoD(t - 9 * B, 0.5).toFixed(4)})`;
    p.irule.style.transformOrigin = `${L.iruleOrigin}px 50%`;
    p.irule.style.transform = `scaleX(${expoD(t - 10 * B, 0.45).toFixed(4)})`;
    p.ilab.style.transform = ty(inOff(t, 10 * B));
    p.ip.style.transform = ty(inOff(t, 10 * B + 0.0625));
    p.whead.style.transform = ty(inOff(t, 11 * B));
    p.wcols.style.transform = ty(inOff(t, 11 * B + 0.0625));
    rows.forEach((row, i) => { row.style.transform = ty(inOff(t, 11 * B + 0.125 + i * 0.0625)); });
    if (done) animated.forEach((el) => { el.style.transform = ""; el.style.filter = ""; });
  }

  // ---- Sound: synthesized on the beat grid, only after a click ----
  let audio: AudioHandle | null = null;
  function startAudio(): AudioHandle | null {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(ctx.destination);
    const master = ctx.createGain(); master.gain.value = 0.75; master.connect(comp);
    const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nb.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < nd.length; i++) { seed = (seed * 16807) % 2147483647; nd[i] = seed / 1073741823.5 - 1; }
    const env = (g: GainNode, t: number, a: number, peak: number, dur: number) => {
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    };
    const kick = (t: number, amp: number) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      env(g, t, 0.004, amp, 0.32); o.connect(g).connect(master); o.start(t); o.stop(t + 0.35);
    };
    const noise = (t: number, dur: number, type: BiquadFilterType, f0: number, f1: number, q: number, amp: number, att = 0.003) => {
      const s = ctx.createBufferSource(); s.buffer = nb;
      const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t);
      if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = ctx.createGain(); env(g, t, att, amp, dur);
      s.connect(f).connect(g).connect(master); s.start(t, (t * 0.37) % 0.5); s.stop(t + dur + 0.02);
    };
    const tone = (t: number, freq: number, dur: number, type: OscillatorType, amp: number, cutoff = 4000) => {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      f.type = "lowpass"; f.frequency.setValueAtTime(cutoff, t); f.frequency.exponentialRampToValueAtTime(300, t + dur);
      env(g, t, 0.005, amp, dur); o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
    };
    const T0 = ctx.currentTime + 0.12;
    const bass = [55, 55, 55, 55, 43.65, 43.65, 43.65, 43.65, 49, 49, 55, 55];
    for (let i = 0; i < 12; i++) {
      const t = T0 + i * B;
      kick(t, i === 8 ? 1.0 : 0.85);
      tone(t, bass[i], 0.24, "sawtooth", 0.22, 600);
      noise(t + B / 2, 0.05, "highpass", 7000, 0, 0.7, 0.22);
      if (i % 2 === 1) noise(t, 0.14, "bandpass", 1700, 0, 0.9, 0.45);
    }
    ([[0, 880], [1, 659.3], [3, 880], [4, 1108.7], [5, 1318.5], [6, 1760], [9, 1318.5], [10, 1108.7], [11, 1760]] as const)
      .forEach(([b, f]) => tone(T0 + b * B, f, 0.18, "square", 0.12, 5000));
    ([[2, 0.34, 500, 5000, 0.35], [3, 0.3, 5000, 700, 0.3], [7, 0.24, 400, 2500, 0.25], [8, 0.4, 3000, 500, 0.35]] as const)
      .forEach(([b, d, f0, f1, a]) => noise(T0 + b * B - d * 0.5, d, "bandpass", f0, f1, 1.2, a, d * 0.5));
    [220, 277.2, 329.6, 440].forEach((f) => tone(T0 + 8 * B, f, 0.7, "triangle", 0.14, 3000));
    return { ctx, delay: 0.12 };
  }
  function stopAudio() { if (audio) { audio.ctx.close().catch(() => {}); audio = null; } }

  // ---- Driver ----
  let raf = 0, start = 0, running = false, disposed = false;
  const controls = (isRunning: boolean) => { skipBtn!.hidden = !isRunning; replayBtn!.hidden = isRunning; soundBtn!.hidden = isRunning; };
  function frame(now: number) {
    const t = (now - start) / 1000;
    if (t >= END) { stopAudio(); finish(); return; } // the last sound ends well before END
    seek(t);
    raf = requestAnimationFrame(frame);
  }
  function play(withSound: boolean) {
    cancelAnimationFrame(raf); stopAudio();
    window.scrollTo(0, 0);
    root.classList.add("entrance-playing");
    layout();
    let delay = 0;
    if (withSound) { audio = startAudio(); if (audio) { audio.ctx.resume().catch(() => {}); delay = audio.delay; } }
    running = true; controls(true);
    start = performance.now() + delay * 1000;
    seek(-1);
    root.classList.remove("entrance-pending");
    raf = requestAnimationFrame(frame);
  }
  function finish() {
    cancelAnimationFrame(raf);
    running = false;
    if (!L) layout();
    seek(END);
    root.classList.remove("entrance-playing", "entrance-pending");
    controls(false);
  }
  const onSkip = () => { stopAudio(); finish(); };
  // The clicked button disappears while the intro plays, so hand keyboard focus to Skip.
  const replay = (withSound: boolean) => { play(withSound); skipBtn.focus({ preventScroll: true }); };
  const onReplay = () => replay(false);
  const onSound = () => replay(true);
  const onKey = (e: KeyboardEvent) => { if (running && e.key === "Escape") onSkip(); };
  const onResize = () => { if (!running) return; layout(); seek((performance.now() - start) / 1000); };
  skipBtn.addEventListener("click", onSkip);
  replayBtn.addEventListener("click", onReplay);
  soundBtn.addEventListener("click", onSound);
  window.addEventListener("resize", onResize);
  window.addEventListener("keydown", onKey);

  // Lets you scrub the entrance from the browser console: __entranceSeek(2.4)
  const hook = window as unknown as { __entranceSeek?: (t: number) => void };
  hook.__entranceSeek = (t: number) => { onSkip(); seek(t); };

  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  // A link to a section (/#contact) should land there, not replay the intro and jump to the top.
  const linked = window.location.hash.length > 1 && !!document.getElementById(window.location.hash.slice(1));
  if (reduce || linked) {
    layout(); finish();
  } else {
    layout(); seek(-1);
    const fontsReady = Promise.race([document.fonts.ready, new Promise((res) => setTimeout(res, 2500))]);
    fontsReady.then(() => { if (!disposed) play(false); });
  }

  return () => {
    disposed = true;
    delete hook.__entranceSeek;
    cancelAnimationFrame(raf); stopAudio();
    skipBtn.removeEventListener("click", onSkip);
    replayBtn.removeEventListener("click", onReplay);
    soundBtn.removeEventListener("click", onSound);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("keydown", onKey);
    layerA.replaceChildren(); layerB.replaceChildren(); fx.replaceChildren();
    root.classList.remove("entrance-playing", "entrance-pending");
  };
}
