// 青花紋樣：全部用 canvas 畫，沒有圖檔。每一段紋飾都依器身的實際周長換算比例，圖案才不會被拉扁。
export type Motif = "peony" | "discord" | "sift" | "rl" | "website" | "synk-atelier" | "weilspa" | "clipboard" | "element-remover" | "character" | "nyx";
type Ctx = CanvasRenderingContext2D;
const INK = "18,42,132";
const DEEP = "10,24,88";
const line = (a = 0.92) => `rgba(${DEEP},${a})`;
const wash = (a = 0.45) => `rgba(${INK},${a})`;

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/** 一個紋樣單位：畫在寬 w、高 1 的框裡。 */
type Cell = (c: Ctx, w: number, i: number) => void;

const petal: Cell = (c, w) => {
  const shape = (s: number) => {
    const m = w / 2, x = (w / 2) * s;
    c.beginPath();
    c.moveTo(m - x, 0);
    c.bezierCurveTo(m - x, 0.45 * s + 0.1, m - x * 0.75, 0.72 * s, m, 0.97 * s);
    c.bezierCurveTo(m + x * 0.75, 0.72 * s, m + x, 0.45 * s + 0.1, m + x, 0);
  };
  shape(0.96); c.fillStyle = wash(0.16); c.fill(); c.lineWidth = 0.035; c.strokeStyle = line(); c.stroke();
  shape(0.72); c.fillStyle = wash(0.62); c.fill();
  shape(0.4); c.fillStyle = "#f7fafc"; c.fill(); c.lineWidth = 0.02; c.stroke();
  c.beginPath(); c.moveTo(w / 2, 0.02); c.lineTo(w / 2, 0.3); c.stroke();
};
const leaf: Cell = (c, w) => {
  c.beginPath(); c.moveTo(0.02, 0); c.quadraticCurveTo(w * 0.34, 0.5, w / 2, 0.98); c.quadraticCurveTo(w * 0.66, 0.5, w - 0.02, 0);
  c.fillStyle = wash(0.2); c.fill(); c.strokeStyle = line(); c.lineWidth = 0.022; c.stroke();
  c.beginPath(); c.moveTo(w * 0.22, 0); c.quadraticCurveTo(w * 0.42, 0.45, w / 2, 0.8); c.quadraticCurveTo(w * 0.58, 0.45, w * 0.78, 0); c.fillStyle = wash(0.6); c.fill();
  c.strokeStyle = "rgba(247,250,252,.85)"; c.lineWidth = 0.014;
  for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(w / 2, 0.08 + k * 0.1); c.lineTo(w * (0.3 + k * 0.03), 0.02 + k * 0.1); c.moveTo(w / 2, 0.08 + k * 0.1); c.lineTo(w * (0.7 - k * 0.03), 0.02 + k * 0.1); c.stroke(); }
};
/** 回紋，但筆畫是 </>：Human, then Code. */
const fret: Cell = (c, w) => {
  c.strokeStyle = line(); c.lineWidth = 0.11; c.lineCap = "square"; c.lineJoin = "miter";
  const p = (pts: number[][]) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * w, y) : c.moveTo(x * w, y))); c.stroke(); };
  p([[0.3, 0.2], [0.12, 0.5], [0.3, 0.8]]);
  p([[0.43, 0.82], [0.57, 0.18]]);
  p([[0.7, 0.2], [0.88, 0.5], [0.7, 0.8]]);
};
const waves: Cell = (c, w) => {
  for (let row = 2; row >= 0; row--) for (const k of [-0.5, 0.5, 1.5]) {
    const x = (k + (row % 2) * 0.5) * w, y = row * 0.34 - 0.04;
    for (let r = 4; r > 0; r--) {
      c.beginPath(); c.arc(x, y, (w * 0.5 * r) / 4, 0, Math.PI);
      c.fillStyle = r % 2 ? wash(0.4) : "#f7fafc"; c.fill(); c.strokeStyle = line(0.8); c.lineWidth = 0.022; c.stroke();
    }
  }
};
const cloud: Cell = (c, w) => {
  const g = (s: number) => {
    c.beginPath(); c.moveTo(w / 2, 0.98 * s);
    c.bezierCurveTo(w * (0.5 - 0.1 * s), 0.75 * s, w * (0.5 - 0.5 * s), 0.8 * s, w * (0.5 - 0.46 * s), 0.45 * s);
    c.bezierCurveTo(w * (0.5 - 0.44 * s), 0.2 * s, w * (0.5 - 0.2 * s), 0.2 * s, w * (0.5 - 0.24 * s), 0);
    c.lineTo(w * (0.5 + 0.24 * s), 0);
    c.bezierCurveTo(w * (0.5 + 0.2 * s), 0.2 * s, w * (0.5 + 0.44 * s), 0.2 * s, w * (0.5 + 0.46 * s), 0.45 * s);
    c.bezierCurveTo(w * (0.5 + 0.5 * s), 0.8 * s, w * (0.5 + 0.1 * s), 0.75 * s, w / 2, 0.98 * s);
  };
  g(1); c.fillStyle = wash(0.72); c.fill(); c.lineWidth = 0.03; c.strokeStyle = line(); c.stroke();
  g(0.78); c.strokeStyle = "rgba(247,250,252,.9)"; c.lineWidth = 0.035; c.stroke();
  g(0.42); c.fillStyle = "#f7fafc"; c.fill();
};

function blossom(c: Ctx, x: number, y: number, r: number, rand: () => number) {
  for (const [n, s, a] of [[9, 1, 0.3], [7, 0.72, 0.5], [5, 0.44, 0.75]] as const) {
    const off = rand() * 3;
    for (let k = 0; k < n; k++) {
      const t = off + (k / n) * Math.PI * 2;
      c.save(); c.translate(x, y); c.rotate(t);
      c.beginPath(); c.moveTo(0, 0);
      c.bezierCurveTo(r * s * 0.5, -r * s * 0.62, r * s * 0.95, -r * s * 0.42, r * s * 0.94, -r * 0.06);
      c.quadraticCurveTo(r * s * 0.82, 0, r * s * 0.94, r * 0.06);
      c.bezierCurveTo(r * s * 0.95, r * s * 0.42, r * s * 0.5, r * s * 0.62, 0, 0);
      c.fillStyle = "#f7fafc"; c.fill();
      const g = c.createLinearGradient(0, 0, r * s, 0); g.addColorStop(0, wash(a + 0.2)); g.addColorStop(0.75, wash(a * 0.5)); g.addColorStop(1, wash(0.04));
      c.fillStyle = g; c.fill(); c.strokeStyle = line(); c.lineWidth = r * 0.035; c.stroke();
      c.restore();
    }
  }
  c.beginPath(); c.arc(x, y, r * 0.15, 0, 7); c.fillStyle = line(); c.fill();
  c.fillStyle = "#f7fafc"; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(x + Math.cos(k * 0.9) * r * 0.09, y + Math.sin(k * 0.9) * r * 0.09, r * 0.018, 0, 7); c.fill(); }
}
function sprig(c: Ctx, x: number, y: number, a: number, s: number) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 0.3, -s * 0.42, s * 0.75, -s * 0.3, s, 0); c.bezierCurveTo(s * 0.7, s * 0.1, s * 0.35, s * 0.22, 0, 0);
  c.fillStyle = wash(0.62); c.fill(); c.strokeStyle = line(); c.lineWidth = s * 0.05; c.stroke();
  c.beginPath(); c.moveTo(s * 0.08, 0); c.quadraticCurveTo(s * 0.5, -s * 0.12, s * 0.86, -s * 0.02); c.strokeStyle = "rgba(247,250,252,.8)"; c.lineWidth = s * 0.035; c.stroke();
  c.restore();
}

const icons: Record<Exclude<Motif, "peony">, (c: Ctx) => void> = {
  discord(c) {
    c.beginPath(); c.roundRect(-0.62, -0.5, 1.24, 0.82, 0.2); c.moveTo(-0.3, 0.3); c.lineTo(-0.36, 0.66); c.lineTo(0.05, 0.31); c.fill(); c.stroke();
    c.save(); c.scale(1, 1); c.beginPath(); c.moveTo(0.12, -0.36); c.bezierCurveTo(-0.02, -0.42, 0, -0.2, 0, -0.08); c.bezierCurveTo(0, 0.06, 0.02, 0.22, -0.13, 0.17); c.strokeStyle = "#f7fafc"; c.lineWidth = 0.09; c.stroke(); c.restore();
  },
  sift(c) {
    c.beginPath(); c.arc(-0.1, -0.1, 0.5, 0, 7); c.fill(); c.stroke();
    c.save(); c.clip(); c.strokeStyle = "#f7fafc"; c.lineWidth = 0.045; for (let k = -5; k < 6; k++) { c.beginPath(); c.moveTo(k * 0.17 - 0.1, -0.7); c.lineTo(k * 0.17 - 0.1, 0.5); c.moveTo(-0.7, k * 0.17 - 0.1); c.lineTo(0.5, k * 0.17 - 0.1); c.stroke(); } c.restore();
    c.lineWidth = 0.15; c.beginPath(); c.moveTo(0.28, 0.28); c.lineTo(0.62, 0.62); c.stroke();
  },
  rl(c) {
    ["2", "4", "8", "16"].forEach((n, i) => {
      const x = i % 2 ? 0.04 : -0.6, y = i > 1 ? 0.04 : -0.6;
      c.globalAlpha = 0.45 + i * 0.18; c.beginPath(); c.roundRect(x, y, 0.56, 0.56, 0.07); c.fill(); c.globalAlpha = 1; c.stroke();
      c.save(); c.fillStyle = "#f7fafc"; c.font = "700 .36px 'Noto Serif TC',serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(n, x + 0.28, y + 0.3); c.restore();
    });
  },
  website(c) {
    c.beginPath(); c.roundRect(-0.68, -0.5, 1.36, 1, 0.08); c.fill(); c.stroke();
    c.fillStyle = "#f7fafc"; c.fillRect(-0.6, -0.24, 1.2, 0.66); for (const k of [0, 1, 2]) { c.beginPath(); c.arc(-0.54 + k * 0.15, -0.37, 0.045, 0, 7); c.fill(); }
    c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.6, 0.42); c.lineTo(-0.2, -0.05); c.lineTo(0.08, 0.26); c.lineTo(0.28, 0.06); c.lineTo(0.6, 0.42); c.stroke();
  },
  "synk-atelier"(c) {
    for (const [x, y, s] of [[-0.08, 0, 0.66], [0.5, -0.46, 0.26], [0.46, 0.48, 0.2]]) { c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x + s * 0.12, y - s * 0.12, x + s, y); c.quadraticCurveTo(x + s * 0.12, y + s * 0.12, x, y + s); c.quadraticCurveTo(x - s * 0.12, y + s * 0.12, x - s, y); c.quadraticCurveTo(x - s * 0.12, y - s * 0.12, x, y - s); c.fill(); c.stroke(); }
  },
  weilspa(c) {
    for (let k = -2; k <= 2; k++) { c.save(); c.translate(0, 0.42); c.rotate(k * 0.5); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-0.3, -0.35, -0.18, -0.75, 0, -0.98); c.bezierCurveTo(0.18, -0.75, 0.3, -0.35, 0, 0); c.globalAlpha = k ? 0.6 : 1; c.fill(); c.globalAlpha = 1; c.stroke(); c.restore(); }
  },
  clipboard(c) {
    c.beginPath(); c.roundRect(-0.46, -0.58, 0.92, 1.2, 0.08); c.fill(); c.stroke(); c.fillStyle = "#f7fafc"; c.fillRect(-0.34, -0.38, 0.68, 0.86); c.beginPath(); c.roundRect(-0.22, -0.7, 0.44, 0.24, 0.06); c.fill(); c.stroke();
    c.lineWidth = 0.055; for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(-0.22, -0.16 + k * 0.2); c.lineTo(k === 2 ? 0.02 : 0.22, -0.16 + k * 0.2); c.stroke(); }
  },
  "element-remover"(c) {
    c.beginPath(); c.roundRect(-0.6, -0.6, 0.78, 0.78, 0.06); c.fill(); c.stroke(); c.setLineDash([0.1, 0.08]); c.beginPath(); c.roundRect(-0.14, -0.14, 0.76, 0.76, 0.06); c.fillStyle = "#f7fafc"; c.fill(); c.stroke(); c.setLineDash([]);
    c.lineWidth = 0.09; c.beginPath(); c.moveTo(0.06, 0.06); c.lineTo(0.42, 0.42); c.moveTo(0.42, 0.06); c.lineTo(0.06, 0.42); c.stroke();
  },
  character(c) {
    c.beginPath(); c.moveTo(-0.56, -0.5); c.quadraticCurveTo(0, -0.7, 0.56, -0.5); c.bezierCurveTo(0.62, 0.2, 0.3, 0.6, 0, 0.7); c.bezierCurveTo(-0.3, 0.6, -0.62, 0.2, -0.56, -0.5); c.fill(); c.stroke();
    c.strokeStyle = "#f7fafc"; c.lineWidth = 0.08; c.beginPath(); c.arc(-0.24, -0.08, 0.13, Math.PI, 0); c.moveTo(0.37, -0.08); c.arc(0.24, -0.08, 0.13, 0, Math.PI, true); c.moveTo(-0.24, 0.24); c.quadraticCurveTo(0, 0.5, 0.24, 0.24); c.stroke();
  },
  nyx(c) {
    c.beginPath(); c.moveTo(-0.76, 0); c.quadraticCurveTo(0, -0.74, 0.76, 0); c.quadraticCurveTo(0, 0.74, -0.76, 0); c.fill(); c.stroke();
    c.fillStyle = "#f7fafc"; c.beginPath(); c.arc(0, 0, 0.3, 0, 7); c.fill(); c.fillStyle = line(); c.beginPath(); c.arc(0, 0, 0.17, 0, 7); c.fill();
  },
};

/** 主紋飾：纏枝花。peony 是大朵牡丹；作品的器物把花心換成開光圖案。 */
function scroll(c: Ctx, total: number, motif: Motif, rand: () => number) {
  const n = Math.max(motif === "peony" ? 4 : 3, Math.round(total / 1.25)) & ~1 || 4, w = total / n;
  c.lineCap = "round"; c.strokeStyle = line();
  c.lineWidth = 0.026; c.beginPath();
  for (let x = 0; x <= total + 0.01; x += 0.02) { const y = 0.5 + 0.4 * Math.cos((x / w) * Math.PI); if (x) c.lineTo(x, y); else c.moveTo(x, y); }
  c.stroke();
  for (let i = 0; i < n; i++) {
    const cx = (i + 0) * w, up = i % 2 ? 1 : -1, cy = 0.5 + up * -0.02, r = Math.min(0.3, w * 0.3);
    for (const ox of [0, total]) {
      const x = cx + ox;
      for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2 + 0.2; sprig(c, x + Math.cos(t) * r * 1.22, cy + Math.sin(t) * r * 1.18, t + (k % 2 ? 0.9 : -0.7), r * (0.36 + 0.14 * rand())); }
      if (motif === "peony") blossom(c, x, cy, r * 1.16, rng(i + 5));
      else {
        c.save(); c.translate(x, cy);
        c.beginPath(); for (let k = 0; k <= 48; k++) { const t = (k / 48) * Math.PI * 2, q = r * (1.12 + 0.07 * Math.abs(Math.sin(t * 4))); c.lineTo(Math.cos(t) * q, Math.sin(t) * q); } c.closePath();
        c.fillStyle = "#f7fafc"; c.fill(); c.strokeStyle = line(); c.lineWidth = 0.022; c.stroke();
        c.scale(r * 1.02, r * 1.02); c.lineWidth = 0.05; c.lineJoin = "round"; c.fillStyle = wash(0.72); c.strokeStyle = line(); icons[motif](c); c.restore();
      }
    }
    const mx = (i + 0.5) * w;
    for (const s of [-1, 1]) {
      const y0 = 0.5 + s * 0.3, dir = s * up;
      c.strokeStyle = line(); c.lineWidth = 0.02; c.beginPath();
      for (let k = 0; k <= 40; k++) { const t = k / 40, a = t * 8.6 * dir, q = 0.15 * (1 - t * 0.86); c.lineTo(mx + Math.cos(a) * q * 1.05, y0 + Math.sin(a) * q); }
      c.stroke();
      sprig(c, mx - 0.15, y0, -1.9 * s, 0.13); sprig(c, mx + 0.15, y0, -1.2 * s, 0.15); sprig(c, mx, y0 + 0.13 * s, s * 0.4, 0.12);
    }
  }
}

export interface Band { from: number; to: number; r: number; kind: "petal" | "leaf" | "fret" | "waves" | "cloud" | "scroll" }
/** v = 0 在足底、1 在口沿；lengthOf 是器身弧長，r 是該段半徑（世界座標）。 */
export function paintVessel(canvas: HTMLCanvasElement, bands: Band[], length: number, motif: Motif) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const { width: W, height: H } = canvas;
  const rand = rng(motif.length * 77 + 3);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = "#f4f8fb"; c.fillRect(0, 0, W, H);
  for (const b of bands) {
    const top = (1 - b.to) * H, h = (b.to - b.from) * H, world = (b.to - b.from) * length, total = (Math.PI * 2 * b.r) / world;
    c.save(); c.beginPath(); c.rect(0, top, W, h); c.clip();
    c.translate(0, top); c.scale(W / total, h);
    if (b.kind === "scroll") scroll(c, total, motif, rand);
    else {
      const [cell, ratio, flip] = ({ petal: [petal, 0.55, true], leaf: [leaf, 0.42, true], fret: [fret, 1.5, false], waves: [waves, 0.9, false], cloud: [cloud, 1.15, false] } as const)[b.kind];
      const n = Math.max(6, Math.round(total / ratio)), w = total / n;
      for (let i = 0; i < n; i++) { c.save(); c.translate(i * w, flip ? 1 : 0); if (flip) c.scale(1, -1); cell(c, w, i); c.restore(); }
    }
    c.restore();
    c.fillStyle = line(0.95);
    for (const y of [top, top + h]) { c.fillRect(0, y - H * 0.0022, W, H * 0.0044); }
  }
  // 蘇麻離青的鐵鏽斑：在鈷料濃的地方再疊一些深點。
  c.globalCompositeOperation = "multiply";
  for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(20,40,110,${0.02 + rand() * 0.06})`; c.beginPath(); c.arc(rand() * W, rand() * H, rand() * W * 0.004, 0, 7); c.fill(); }
  c.globalCompositeOperation = "source-over";
}
export function brush(canvas: HTMLCanvasElement, u: number, v: number, pu: number, pv: number, aspect: number, size: number) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const { width: W, height: H } = canvas;
  if (Math.abs(u - pu) > 0.5) pu += u > pu ? 1 : -1;
  const d = Math.hypot((u - pu) * W, (v - pv) * H), n = Math.max(1, Math.ceil(d / 3)), ry = size * H, rx = ry * aspect;
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = (pu + (u - pu) * t) * W, y = (1 - (pv + (v - pv) * t)) * H;
    for (const ox of [-W, 0, W]) {
      if (x + ox < -rx * 2 || x + ox > W + rx * 2) continue;
      c.save(); c.translate(x + ox, y); c.scale(rx, ry);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${INK},.34)`); g.addColorStop(0.72, `rgba(${INK},.3)`); g.addColorStop(1, `rgba(${INK},0)`);
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore();
    }
  }
}
