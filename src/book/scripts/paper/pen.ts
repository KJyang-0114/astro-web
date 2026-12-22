// 刀模：用 canvas 2D 畫剪影（有顏色 = 紙，擦掉 = 鏤空），再描成向量輪廓。座標單位和場景相同，y 向上。
export type Pt = [number, number];
export class Pen {
  constructor(readonly ctx: CanvasRenderingContext2D) {}
  /** 之後的圖形改成鏤空，直到 fn 結束。 */
  cut(fn: () => void) {
    const { ctx } = this, before = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = "destination-out"; fn(); ctx.globalCompositeOperation = before;
  }
  rect(x: number, y: number, w: number, h: number, r = 0) {
    const { ctx } = this; ctx.beginPath();
    if (r) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
    ctx.fill();
  }
  circle(x: number, y: number, r: number, ry = r) { const { ctx } = this; ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, 7); ctx.fill(); }
  ring(x: number, y: number, r: number, w: number, from = 0, to = Math.PI * 2) {
    const { ctx } = this; ctx.beginPath(); ctx.lineCap = "butt"; ctx.lineWidth = w; ctx.arc(x, y, r, from, to); ctx.stroke();
  }
  poly(points: Pt[]) { const { ctx } = this; ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); }
  line(points: Pt[], w: number, cap: CanvasLineCap = "butt") {
    const { ctx } = this; ctx.beginPath(); ctx.lineWidth = w; ctx.lineCap = cap; ctx.lineJoin = cap === "round" ? "round" : "miter";
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  }
  /** 自由曲線；w 有值就描邊，否則填滿。 */
  path(fn: (ctx: CanvasRenderingContext2D) => void, w = 0, cap: CanvasLineCap = "round") {
    const { ctx } = this; ctx.beginPath(); fn(ctx);
    if (w) { ctx.lineWidth = w; ctx.lineCap = cap; ctx.lineJoin = "round"; ctx.stroke(); } else ctx.fill();
  }
  /** 拱形開口或拱形牆：底邊中心 x、底 y、寬、總高。 */
  arch(x: number, y: number, w: number, h: number) {
    const { ctx } = this, r = Math.min(w / 2, h); ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y + h - r);
    ctx.arc(x, y + h - r, r, Math.PI, 0, true); ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill();
  }
  text(value: string, x: number, y: number, size: number, font = "300", align: CanvasTextAlign = "center", spacing = 0) {
    const { ctx } = this; ctx.save(); ctx.translate(x, y); ctx.scale(size / 100, -size / 100);
    ctx.font = `${font} 100px "Lexend Paper","PingFang TC",sans-serif`; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(value, 0, 0); ctx.restore();
  }
  at(x: number, y: number, fn: () => void, scale = 1, rotate = 0) { const { ctx } = this; ctx.save(); ctx.translate(x, y); ctx.rotate(rotate); ctx.scale(scale, scale); fn(); ctx.restore(); }
  /** 左右各畫一次。 */
  mirror(fn: (side: 1 | -1) => void) { const { ctx } = this; fn(1); ctx.save(); ctx.scale(-1, 1); fn(-1); ctx.restore(); }
  /** 一排格窗：在範圍內切 cols × rows 個孔。 */
  windows(x: number, y: number, w: number, h: number, cols: number, rows: number, gapX: number, gapY = gapX, skip?: (c: number, r: number) => boolean) {
    const cw = (w - gapX * (cols - 1)) / cols, ch = (h - gapY * (rows - 1)) / rows;
    this.cut(() => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!skip?.(c, r)) this.rect(x + c * (cw + gapX), y + r * (ch + gapY), cw, ch); });
  }
}
/** 固定種子亂數，讓每次造訪的細節相同。 */
export function seeded(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
