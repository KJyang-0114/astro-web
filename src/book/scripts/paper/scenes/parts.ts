import type { Pen, Pt } from "../pen";
import type { Piece } from "../book";
/** 對話框：圓角框加尾巴，內文是長短不一的刀口。 */
export function bubble(pen: Pen, x: number, y: number, w: number, h: number, tail: -1 | 0 | 1, rows: number[], r = Math.min(w, h) * .22) {
  pen.rect(x - w / 2, y, w, h, r); if (tail) pen.poly([[x + tail * w * .16, y + .02], [x + tail * w * .4, y - h * .22], [x + tail * w * .36, y + h * .2]]);
  const pad = w * .13, lh = (h - pad * 1.5) / rows.length; pen.cut(() => rows.forEach((len, i) => pen.rect(x - w / 2 + pad, y + h - pad * .75 - lh * (i + .72), (w - pad * 2) * len, lh * .42, lh * .21)));
}
/** 框：外框與內緣一圈細孔。 */
export function frame(pen: Pen, x: number, y: number, w: number, h: number, t: number, r = .02, holes = true) {
  pen.rect(x - w / 2, y, w, h, r); pen.cut(() => pen.rect(x - w / 2 + t, y + t, w - t * 2, h - t * 2, r * .6));
  if (!holes) return; const s = t * .34, step = s * 2.4; pen.cut(() => { for (let i = 0; i < Math.floor((w - t) / step); i++) { const px = x - w / 2 + t * .6 + i * step; pen.rect(px, y + t * .33, s, s); pen.rect(px, y + h - t * .33 - s, s, s); } for (let i = 1; i < Math.floor((h - t) / step); i++) { const py = y + t * .6 + i * step; pen.rect(x - w / 2 + t * .33, py, s, s); pen.rect(x + w / 2 - t * .33 - s, py, s, s); } });
}
/** 瀏覽器視窗：標題列與內容區塊，block 為 [x, y, w, h]，座標 0–1，從左上算。 */
export function browser(pen: Pen, x: number, y: number, w: number, h: number, blocks: Array<[number, number, number, number]>, r = .03) {
  pen.rect(x - w / 2, y, w, h, r); const bar = Math.min(.13, h * .12), l = x - w / 2, t = y + h - bar;
  pen.cut(() => { for (let i = 0; i < 3; i++) pen.circle(l + bar * (.55 + i * .55), t + bar * .5, bar * .15); pen.rect(l + bar * 2.4, t + bar * .32, w - bar * 3.2, bar * .36, bar * .18); pen.rect(l + .03, t - .012, w - .06, .012); const ih = h - bar - .05; blocks.forEach(([bx, by, bw, bh]) => pen.rect(l + .05 + bx * (w - .1), t - .03 - (by + bh) * (ih - .03), bw * (w - .1), bh * (ih - .03), .012)); });
}
/** 圓篩：外圈加規則排列的圓孔。 */
export function sieve(pen: Pen, x: number, y: number, r: number, hole: number, pitch: number, rim = .1) {
  pen.circle(x, y, r); pen.cut(() => { const n = Math.ceil(r / pitch) + 1; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const px = (i + (j & 1) * .5) * pitch, py = j * pitch * .866; if (Math.hypot(px, py) < r * (1 - rim) - hole) pen.circle(x + px, y + py, hole); } const m = Math.round(r * 60); for (let i = 0; i < m; i++) { const a = i / m * 6.2832; pen.circle(x + Math.cos(a) * r * (1 - rim * .42), y + Math.sin(a) * r * (1 - rim * .42), r * rim * .11); } });
}
/** 階梯狀底座：平台加正面的拱廊。 */
export function plinth(w: number, h: number, z0: number, z1: number, n: number, lift = 0): Piece[] {
  return [{ kind: "deck", w, h, z0, z1, lift }, { kind: "v", z: z1 + .008, s: -1, beta: 88, w: w - .01, h: h + .01, lift, res: 1.5, draw: pen => { pen.rect(-w, 0, w * 2, h + .01); pen.cut(() => { const b = (w * 2) / n; for (let i = 0; i < n; i++) pen.arch(-w + b * (i + .5), h * .14, b * .56, h * .64); }); } }];
}
export const poly = (n: number, r: number, turn = 0): Pt[] => Array.from({ length: n }, (_, i) => [Math.cos(turn + i / n * 6.2832) * r, Math.sin(turn + i / n * 6.2832) * r]);
/** 花：多層花瓣，瓣上有脈。 */
export function flower(pen: Pen, x: number, y: number, r: number, petals: number, turn = 0) {
  for (let i = 0; i < petals; i++) pen.at(x, y, () => { pen.path(c => { c.moveTo(0, 0); c.bezierCurveTo(r * .35, r * .42, r * .82, r * .34, r, 0); c.bezierCurveTo(r * .82, -r * .34, r * .35, -r * .42, 0, 0); }); pen.cut(() => { pen.path(c => { c.moveTo(r * .42, 0); c.lineTo(r * .84, 0); }, r * .028); pen.path(c => { c.moveTo(r * .46, r * .07); c.quadraticCurveTo(r * .64, r * .15, r * .78, r * .12); }, r * .024); pen.path(c => { c.moveTo(r * .46, -r * .07); c.quadraticCurveTo(r * .64, -r * .15, r * .78, -r * .12); }, r * .024); }); }, 1, turn + i / petals * 6.2832);
  pen.circle(x, y, r * .24); pen.cut(() => { for (let i = 0; i < 9; i++) pen.circle(x + Math.cos(i * .7) * r * .14, y + Math.sin(i * .7) * r * .14, r * .022); pen.circle(x, y, r * .05); });
}
/** 波浪：重複的捲浪與底下的水紋。 */
export function waves(pen: Pen, w: number, h: number, n: number, phase: number) {
  const step = (w * 2) / n; pen.rect(-w, 0, w * 2, h * .52);
  for (let i = -1; i <= n; i++) { const x = -w + step * (i + phase); pen.path(c => { c.moveTo(x - step * .5, h * .4); c.bezierCurveTo(x - step * .2, h * .46, x, h * .98, x + step * .42, h * .95); c.bezierCurveTo(x + step * .62, h * .9, x + step * .6, h * .66, x + step * .4, h * .69); c.bezierCurveTo(x + step * .5, h * .74, x + step * .44, h * .84, x + step * .32, h * .8); c.bezierCurveTo(x + step * .16, h * .74, x + step * .2, h * .5, x + step * .56, h * .4); c.closePath(); }); }
  pen.cut(() => { for (let i = -1; i <= n; i++) for (let k = 0; k < 4; k++) { const x = -w + step * (i + phase); pen.path(c => { c.moveTo(x - step * (.3 - k * .05), h * (.42 - k * .09)); c.bezierCurveTo(x - step * .05, h * (.5 - k * .09), x + step * .02, h * (.72 - k * .12), x + step * (.12 + k * .05), h * (.78 - k * .15)); }, h * .017); } });
}
