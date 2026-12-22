import type { Pen, Pt } from "../pen";
import { seeded } from "../pen";
import type { Piece, Stand } from "../book";
export type Roof = "flat" | "step" | "spire" | "gable" | "barrel" | "mast" | "crown" | "shed";
/** 一棟樓：輪廓、窗、底層拱廊。x 是中心。 */
export function tower(pen: Pen, x: number, w: number, h: number, { roof = "flat", cols = 4, rows = 8, foot = .14, arcade = true, style = "grid", y = 0 }: { roof?: Roof; cols?: number; rows?: number; foot?: number; arcade?: boolean; style?: "grid" | "slot" | "band" | "arch" | "none"; y?: number } = {}) {
  const l = x - w / 2, t = y + h; pen.rect(l, 0, w, t);
  if (roof === "step") { pen.rect(x - w * .36, t, w * .72, h * .07); pen.rect(x - w * .2, t + h * .07, w * .4, h * .06); pen.rect(x - .008, t, .016, h * .24); }
  if (roof === "spire") { pen.poly([[l, t], [x, t + w * 1.5], [l + w, t]]); pen.rect(x - .007, t, .014, w * 1.9); }
  if (roof === "gable") pen.poly([[l - .015, t], [x, t + w * .42], [l + w + .015, t]]);
  if (roof === "shed") pen.poly([[l, t], [l + w, t + w * .34], [l + w, t]]);
  if (roof === "barrel") { pen.circle(x, t, w / 2, w * .4); pen.rect(x - .006, t, .012, w * .62); }
  if (roof === "mast") { pen.rect(l + w * .1, t, w * .8, .03); pen.rect(x - w * .2, t, .014, h * .16); pen.rect(x + w * .16, t, .012, h * .1); }
  if (roof === "crown") for (let i = 0; i < 5; i++) pen.rect(l + (w - w * .1) * (i / 4), t, w * .1, .05);
  const px = Math.min(.035, w * .1), iw = w - px * 2, bottom = y + foot + .03, ih = t - bottom - px; if (ih <= .04 || style === "none") return;
  if (style === "grid") pen.windows(l + px, bottom, iw, ih, cols, rows, iw / cols * .42, ih / rows * .36);
  if (style === "slot") pen.windows(l + px, bottom, iw, ih, cols, rows, iw / cols * .5, ih / rows * .16);
  if (style === "band") pen.windows(l + px, bottom, iw, ih, cols, rows, iw / cols * .14, ih / rows * .5);
  if (style === "arch") pen.cut(() => { const cw = iw / cols, ch = ih / rows; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pen.arch(l + px + cw * (c + .5), bottom + ch * r, cw * .56, ch * .68); });
  if (style === "band") for (let c = 1; c < cols * 3; c++) pen.rect(l + px + (iw * c) / (cols * 3) - .003, bottom, .006, ih);
  if (arcade && foot > .08) pen.cut(() => { const n = Math.max(1, Math.round(w / .11)), cw = iw / n; for (let i = 0; i < n; i++) pen.arch(l + px + cw * (i + .5), y + .0, cw * .62, foot * .78); });
  pen.rect(l, 0, w, .012);
}
/** 樹：主幹加分岔的枝，葉子是細碎的橢圓。 */
export function tree(pen: Pen, x: number, y: number, h: number, seed: number, leafy = 1) {
  const rnd = seeded(seed), grow = (px: number, py: number, a: number, len: number, w: number, depth: number) => {
    const bend = (rnd() - .5) * .35, mx = px + Math.cos(a + bend) * len * .55, my = py + Math.sin(a + bend) * len * .55, ex = px + Math.cos(a) * len, ey = py + Math.sin(a) * len;
    pen.path(c => { c.moveTo(px, py); c.quadraticCurveTo(mx, my, ex, ey); }, w);
    if (depth === 0) { for (let i = 0; i < 3 * leafy; i++) leaf(pen, ex + (rnd() - .5) * h * .07, ey + (rnd() - .5) * h * .07, h * (.05 + rnd() * .03), rnd() * 6.3); return; }
    const n = depth > 2 ? 3 : 2 + +(rnd() < .55); for (let i = 0; i < n; i++) grow(ex, ey, a + ((i - (n - 1) / 2) * 1.05 + (rnd() - .5) * .3) * (n > 2 ? .62 : .8), len * (.66 + rnd() * .14), w * .66, depth - 1);
    if (depth < 3) for (let i = 0; i < 2; i++) leaf(pen, mx, my, h * .05, a + (i ? 1 : -1) * .9);
  };
  grow(x, y, Math.PI / 2, h * .34, h * .045, 3);
}
export function leaf(pen: Pen, x: number, y: number, len: number, a: number, fat = .3) {
  pen.at(x, y, () => pen.path(c => { c.moveTo(0, 0); c.quadraticCurveTo(len * .5, len * fat, len, 0); c.quadraticCurveTo(len * .5, -len * fat, 0, 0); }), 1, a);
}
/** 蕨類或長莖：沿曲線對生的葉。 */
export function frond(pen: Pen, x: number, y: number, h: number, lean: number, n = 9, size = .2) {
  const p = (t: number): Pt => [x + lean * t * t, y + h * t]; pen.path(c => { c.moveTo(x, y); for (let i = 1; i <= 20; i++) c.lineTo(...p(i / 20)); }, h * .018);
  for (let i = 1; i <= n; i++) { const t = .16 + (i / n) * .84, [px, py] = p(t), up = Math.atan2(h, 2 * lean * t), s = h * size * Math.sin(Math.min(1, t * 1.02) * 2.75 + .32); leaf(pen, px, py, s, up + .85, .26); leaf(pen, px, py, s, up - .85, .26); }
  const [tx, ty] = p(1); leaf(pen, tx, ty - h * .01, h * size * .6, Math.atan2(h, 2 * lean), .26);
}
export function person(pen: Pen, x: number, y: number, h: number) {
  pen.circle(x, y + h * .9, h * .075); pen.path(c => { c.moveTo(x - h * .09, y + h * .8); c.quadraticCurveTo(x, y + h * .86, x + h * .09, y + h * .8); c.lineTo(x + h * .1, y + h * .42); c.lineTo(x + h * .06, y); c.lineTo(x + h * .015, y); c.lineTo(x, y + h * .36); c.lineTo(x - h * .02, y); c.lineTo(x - h * .07, y); c.lineTo(x - h * .1, y + h * .42); c.closePath(); });
  pen.rect(x - h * .16, y, h * .32, .012);
}
/** 站在書頁上的樹，兩片交叉。 */
export const treeAt = (x: number, z: number, h: number, seed: number, tint: Stand["tint"] = "white"): Piece => ({ kind: "stand", x, z, w: h * .5, h: h * 1.06, cross: true, tint, res: 1.3, draw: pen => { tree(pen, 0, 0, h * .92, seed); pen.rect(-h * .1, 0, h * .2, .014); } });
export const personAt = (x: number, z: number, h: number, turn = 0): Piece => ({ kind: "stand", x, z, w: h * .3, h: h * 1.02, turn, res: 1.6, draw: pen => person(pen, 0, 0, h) });
/** 建築模型裡的樹：一片葉形的紙，葉脈是細長的刀口。 */
export function modelTree(pen: Pen, x: number, h: number, round = false, slits = 9) {
  const y0 = h * .2, th = h - y0, half = round ? h * .33 : h * .17, r = (t: number) => half * (round ? Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) : Math.sin(Math.PI * Math.pow(t, .72)) ** .9);
  pen.rect(x - h * .014, 0, h * .028, h * .5); pen.rect(x - h * .09, 0, h * .18, .014);
  pen.path(c => { c.moveTo(x, y0); for (let i = 1; i <= 40; i++) c.lineTo(x + r(i / 40), y0 + (th * i) / 40); for (let i = 39; i >= 0; i--) c.lineTo(x - r(i / 40), y0 + (th * i) / 40); });
  pen.cut(() => { for (let i = 0; i < slits; i++) { const t = .07 + (i / slits) * .8, w = r(Math.min(1, t + .1)) * .78, y = y0 + th * t; if (w < h * .03) continue; for (const s of [1, -1]) pen.line([[x + s * h * .022, y], [x + s * w, y + w * .62]], th / slits * .36, "round"); } });
}
export const plant = (x: number, z: number, h: number, round = false, tint: Stand["tint"] = "white", turn = .3): Piece => ({ kind: "stand", x, z, w: h * .4, h: h * 1.03, cross: true, tint, turn, res: 1.5, draw: pen => modelTree(pen, 0, h, round, round ? 8 : 11) });
/** 立面：柱列、拱、檐口、玫瑰窗，用在主角建築。 */
export function facade(pen: Pen, x: number, w: number, h: number, bays: number) {
  pen.rect(x - w / 2, 0, w, h); pen.rect(x - w / 2 - .03, h, w + .06, .03); pen.rect(x - w / 2 - .015, h * .52, w + .03, .02);
  pen.cut(() => { const b = w / bays; for (let i = 0; i < bays; i++) { const cx = x - w / 2 + b * (i + .5); pen.arch(cx, 0, b * .62, h * .44); pen.arch(cx - b * .16, h * .6, b * .22, h * .28); pen.arch(cx + b * .16, h * .6, b * .22, h * .28); } });
}
