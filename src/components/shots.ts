import type { ShotKind } from "@/data/profile";

// A screen reduced to what the halftone needs: brightness and "is this red" per sample.
export type Shot = { lum: Float32Array; red: Uint8Array };
export const SHOT_W = 96;
export const SHOT_H = 60;
const CARD_W = 480;
const CARD_H = 300;

function analyze(src: CanvasImageSource): Shot {
  const c = document.createElement("canvas");
  c.width = SHOT_W; c.height = SHOT_H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(src, 0, 0, SHOT_W, SHOT_H);
  const d = g.getImageData(0, 0, SHOT_W, SHOT_H).data;
  const lum = new Float32Array(SHOT_W * SHOT_H);
  const red = new Uint8Array(SHOT_W * SHOT_H);
  for (let i = 0; i < lum.length; i++) {
    const r = d[i * 4], gr = d[i * 4 + 1], b = d[i * 4 + 2];
    lum[i] = (0.2126 * r + 0.7152 * gr + 0.0722 * b) / 255;
    red[i] = r > 150 && gr < 110 && b < 110 ? 1 : 0;
  }
  return { lum, red };
}

const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// Drawn stand-ins for real screenshots, based on the actual projects.
function placeholder(kind: ShotKind, title: string, font: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = CARD_W; c.height = CARD_H;
  const g = c.getContext("2d")!;
  const W = CARD_W, H = CARD_H;
  const ink = "#111318", grey = "#9aa0aa", soft = "#e6e8ec", red = "#d7301a", paper = "#f3f4f6";
  const box = (x: number, y: number, w: number, h: number, r: number, color: string) => {
    g.fillStyle = color; g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
    g.fill();
  };
  const bars = (x: number, y: number, widths: number[], bh: number, gap: number, color: string) => {
    g.fillStyle = color; widths.forEach((wd, i) => g.fillRect(x, y + i * (bh + gap), wd, bh));
  };
  const cond = (weight: number, px: number) => {
    g.font = `${weight} ${px}px ${font}`;
    try { (g as unknown as { fontStretch: string }).fontStretch = "condensed"; } catch { /* unsupported */ }
  };

  g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H);
  g.fillStyle = ink; g.fillRect(0, 0, W, 28);
  ["#4a4f5c", "#4a4f5c", red].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(16 + i * 14, 14, 4, 0, 7); g.fill(); });
  g.fillStyle = paper; g.font = `600 12px ${font}`; g.fillText(title, 64, 18);

  if (kind === "chat") {
    box(24, 46, 230, 44, 10, soft); bars(38, 58, [180, 120], 7, 8, grey);
    box(W - 234, 104, 210, 44, 10, red); bars(W - 220, 116, [170, 90], 7, 8, "#ffffff");
    box(24, 162, 270, 62, 10, soft); bars(38, 174, [230, 200, 140], 7, 8, grey);
    g.strokeStyle = "#c9ccd3"; g.lineWidth = 2; g.strokeRect(24, H - 48, W - 48, 32);
    g.fillStyle = ink; g.fillRect(W - 60, H - 44, 30, 24);
  } else if (kind === "rewards") {
    g.fillStyle = ink; cond(850, 40); g.fillText("REWARDS", 24, 78);
    box(W - 150, 50, 126, 30, 15, red); g.fillStyle = "#ffffff"; g.font = `700 13px ${font}`; g.fillText("Payout sent", W - 126, 70);
    for (let i = 0; i < 9; i++) { const bh = 30 + hash(i, 4) * 130; g.fillStyle = i === 8 ? red : ink; g.fillRect(24 + i * 48, H - 28 - bh, 32, bh); }
  } else if (kind === "mentor") {
    g.fillStyle = paper; g.fillRect(0, 28, 120, H - 28);
    g.fillStyle = red; g.fillRect(16, 46, 8, 8); bars(32, 46, [70, 60, 80, 64, 52, 72], 7, 14, grey);
    box(140, 44, W - 164, 128, 8, ink);
    ([[160, 64, 120, red], [160, 82, 220, grey], [176, 100, 180, grey], [176, 118, 140, "#ffffff"], [160, 136, 90, grey], [160, 154, 160, red]] as const)
      .forEach(([x, y, wd, col]) => { g.fillStyle = col; g.fillRect(x, y, wd, 7); });
    box(140, 190, W - 200, 52, 10, soft); bars(154, 202, [220, 160], 7, 9, grey);
  } else if (kind === "trophy") {
    g.fillStyle = ink; cond(850, 170); g.fillText("1ST", 24, H - 64);
    const tw = g.measureText("1ST").width; g.fillStyle = red; g.fillRect(24 + tw + 6, H - 94, 30, 30);
    g.fillStyle = ink; g.font = `600 16px ${font}`; g.fillText("BrainBytes Hackathon · 2025", 26, H - 30);
  } else if (kind === "terminal") {
    g.fillStyle = ink; g.fillRect(0, 28, W, H - 28);
    for (let i = 0; i < 10; i++) {
      const y = 48 + i * 24;
      g.fillStyle = i % 3 === 0 ? red : "#4a4f5c"; g.fillRect(20, y, 8, 8);
      g.fillStyle = i % 3 === 0 ? soft : grey; g.fillRect(38, y, 60 + hash(i, 7) * 300, 8);
    }
  } else {
    g.fillStyle = grey; [24, 110, 176, 242].forEach((x, i) => g.fillRect(x, 44, i ? 46 : 70, 6));
    box(24, 64, W - 48, 100, 6, soft);
    g.fillStyle = ink; g.fillRect(44, 92, 240, 16); g.fillRect(44, 116, 180, 16);
    box(44, 140, 90, 16, 8, red);
    const cw = (W - 48 - 32) / 3;
    for (let i = 0; i < 3; i++) { box(24 + i * (cw + 16), 180, cw, 92, 6, soft); bars(36 + i * (cw + 16), 196, [cw - 40, cw - 70, cw - 56], 6, 8, grey); }
  }
  return c;
}

// Placeholders first (synchronous), then real screenshots replace them as they load.
export function loadShots(
  list: { kind: ShotKind; title: string; src?: string }[],
  font: string,
  onUpdate: () => void,
): Shot[] {
  const shots = list.map((s) => analyze(placeholder(s.kind, s.title, font)));
  list.forEach((s, i) => {
    if (!s.src) return;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      // Cover-fit the screenshot into the card's 16:10 frame
      const c = document.createElement("canvas");
      c.width = CARD_W; c.height = CARD_H;
      const g = c.getContext("2d")!;
      const sc = Math.max(CARD_W / img.width, CARD_H / img.height);
      g.drawImage(img, (CARD_W - img.width * sc) / 2, (CARD_H - img.height * sc) / 2, img.width * sc, img.height * sc);
      shots[i] = analyze(c);
      onUpdate();
    };
    img.src = s.src;
  });
  return shots;
}
