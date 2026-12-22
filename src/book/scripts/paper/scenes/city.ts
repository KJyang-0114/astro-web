import { stockFor } from "../../../data/stocks";
import type { Piece, SceneDef } from "../book";
import type { Pen } from "../pen";
import { clamp, ease, float } from "./moves";
import { facade, plant, tower } from "./kit";
/** 第二行標題：C 站在書溝最低處，放大一點才讀得出是大寫。 */
const capital = (pen: Pen, x: number, y: number, size: number) => {
  const { ctx } = pen, parts: Array<[string, number]> = [["then ", size], ["C", size * 1.2], ["ode.", size]];
  ctx.save(); ctx.font = '300 100px "Lexend Paper","PingFang TC",sans-serif';
  const widths = parts.map(([t, s]) => (ctx.measureText(t).width * s) / 100); ctx.restore();
  let left = x - widths.reduce((a, w) => a + w, 0) / 2;
  parts.forEach(([t, s], i) => { pen.text(t, left, y, s, "300", "left"); left += widths[i]; });
};
/** 首頁：標題本身就是天際線。 */
export const city: SceneDef = {
  accent: "#e8ab3c", show: 4.6, stock: stockFor("home"),
  lamps: [{ x: -.75, y: .42, z: -.86, power: .5 }, { x: .8, y: .4, z: -.2, power: .42 }],
  emboss: pen => { // 廣場鋪面：同心弧與放射線的壓紋
    for (let r = .95; r < 2.6; r += .17) pen.ring(0, -.1, r, .012, Math.PI, Math.PI * 2);
    for (let i = 0; i <= 28; i++) { const a = Math.PI + (i / 28) * Math.PI; pen.line([[Math.cos(a) * .95, -.1 + Math.sin(a) * .95], [Math.cos(a) * 2.6, -.1 + Math.sin(a) * 2.6]], .01); }
  },
  pieces: [
    { kind: "v", z: -1.05, s: -1, beta: 81, w: 2.12, h: 2.3, draw: pen => {
      pen.text("Human,", 0, 1.36, 1.12, "300"); pen.rect(-1.98, 1.3, 3.96, .075);
      tower(pen, -1.72, .44, 1.3, { cols: 4, rows: 13, style: "slot" }); tower(pen, -1.24, .4, 1.3, { cols: 3, rows: 15, style: "band" }); tower(pen, -.8, .34, 1.3, { cols: 4, rows: 12 });
      tower(pen, .82, .36, 1.3, { cols: 4, rows: 14 }); tower(pen, 1.26, .42, 1.3, { cols: 3, rows: 12, style: "arch" }); tower(pen, 1.74, .42, 1.3, { cols: 5, rows: 13, style: "slot" });
      tower(pen, 0, 1.2, 1.3, { cols: 9, rows: 8, style: "arch" });
    } },
    { kind: "v", z: -.74, s: -1, beta: 79, w: 2.1, h: 1.7, tint: "stock", draw: pen => {
      tower(pen, -1.84, .36, .74, { roof: "step", cols: 4, rows: 9 }); tower(pen, -1.44, .4, 1.0, { roof: "flat", cols: 3, rows: 14, style: "band" }); tower(pen, -1.02, .38, .84, { roof: "gable", cols: 4, rows: 8, style: "arch" }); tower(pen, -.6, .4, 1.06, { roof: "mast", cols: 5, rows: 14, style: "slot" });
      tower(pen, -.16, .42, .9, { roof: "barrel", cols: 4, rows: 9, style: "arch" }); tower(pen, .3, .42, 1.04, { roof: "crown", cols: 5, rows: 12 }); tower(pen, .74, .4, .86, { roof: "shed", cols: 3, rows: 11, style: "band" }); tower(pen, 1.16, .4, 1.06, { roof: "flat", cols: 4, rows: 13, style: "slot" }); tower(pen, 1.56, .36, .88, { roof: "barrel", cols: 3, rows: 8, style: "arch" }); tower(pen, 1.92, .3, .7, { roof: "step", cols: 3, rows: 8 });
    } },
    { kind: "v", z: -.42, s: -1, beta: 80, w: 2.14, h: 1.5, draw: pen => {
      capital(pen, -.03, .56, .82); pen.rect(-2.08, .5, 4.16, .07);
      tower(pen, -1.86, .42, .5, { cols: 5, rows: 5 }); tower(pen, -1.42, .4, .5, { cols: 4, rows: 4, style: "arch" }); tower(pen, -.96, .46, .5, { cols: 3, rows: 6, style: "band" }); tower(pen, -.48, .44, .5, { cols: 6, rows: 4, style: "slot" });
      tower(pen, 0, .46, .5, { cols: 4, rows: 4, style: "arch" }); tower(pen, .48, .44, .5, { cols: 5, rows: 5 }); tower(pen, .95, .44, .5, { cols: 3, rows: 6, style: "band" }); tower(pen, 1.42, .44, .5, { cols: 4, rows: 4, style: "arch" }); tower(pen, 1.88, .42, .5, { cols: 6, rows: 4, style: "slot" });
    } },
    // 中央的階梯與門廊：真正的平台，不是平面立牌。
    { kind: "deck", w: .62, h: .1, z0: -.14, z1: .62 }, { kind: "deck", w: .5, h: .19, z0: -.14, z1: .5 }, { kind: "deck", w: .38, h: .28, z0: -.14, z1: .38 },
    ...[[.61, .11, .628], [.49, .2, .508], [.37, .29, .388]].map(([w, h, z], i): Piece => ({ kind: "v", z, s: -1, beta: 88, w, h, res: 1.5, draw: pen => { pen.rect(-w, 0, w * 2, h); const n = 18 - i * 4, b = (w * 2) / n; pen.cut(() => { for (let k = 0; k < n; k++) pen.arch(-w + b * (k + .5), i * .09, b * .6, .07); }); } })),
    { kind: "v", z: .02, s: 1, beta: 83, w: .36, h: .5, lift: .28, res: 1.4, draw: pen => { facade(pen, 0, .6, .26, 6); pen.poly([[-.34, .29], [0, .44], [.34, .29]]); pen.cut(() => { pen.circle(0, .345, .035); pen.poly([[-.2, .31], [-.07, .368], [-.07, .31]]); pen.poly([[.2, .31], [.07, .368], [.07, .31]]); }); pen.rect(-.006, .4, .012, .1); } },
    { kind: "v", z: .06, s: 1, beta: 76, w: 2.04, h: .72, res: 1.25, draw: pen => {
      pen.mirror(m => { facade(pen, 1.0, .5, m > 0 ? .4 : .34, 5); tower(pen, 1.44, .3, m > 0 ? .3 : .46, { roof: m > 0 ? "gable" : "flat", cols: 4, rows: m > 0 ? 3 : 6, foot: .1, style: m > 0 ? "arch" : "slot" }); tower(pen, 1.8, .36, m > 0 ? .5 : .32, { roof: m > 0 ? "step" : "shed", cols: 5, rows: m > 0 ? 7 : 4, foot: .1, style: m > 0 ? "band" : "grid" }); pen.rect(.66, 0, 1.32, .02); });
    } },
    plant(-1.95, .8, .5), plant(-1.72, 1.0, .34, true), plant(-1.32, .74, .4), plant(-.92, .82, .28, true), plant(.86, .8, .42), plant(1.12, .98, .28, true), plant(1.66, .84, .32, true), plant(1.98, .86, .54),
    // 太陽從天際線後面升起；熱氣球、電車與紙飛機。
    float(.02, -1.24, .52, 2.75, pen => { pen.circle(0, 2.2, .33); for (let i = 0; i < 20; i++) pen.at(0, 2.2, () => pen.poly([[.38, -.018], [.48, 0], [.38, .018]]), 1, i / 20 * 6.2832); pen.ring(0, 2.2, .39, .018); }, (m, c) => { m.py = 2.2; m.y = -1.7 * (1 - ease(c.p, 0, 2)); m.r = c.t * .12 + c.p * .1; }, { tint: "accent" }),
    float(-2.02, -.5, .34, 2.4, pen => { const y = 1.95; pen.path(q => { q.moveTo(-.07, y - .3); q.bezierCurveTo(-.12, y - .16, -.29, y - .08, -.29, y + .1); q.bezierCurveTo(-.29, y + .46, .29, y + .46, .29, y + .1); q.bezierCurveTo(.29, y - .08, .12, y - .16, .07, y - .3); q.closePath(); }); pen.cut(() => { for (const x of [-.16, -.055, .055, .16]) pen.path(q => { q.moveTo(x * .36, y - .24); q.quadraticCurveTo(x * 1.35, y, x * .5, y + .3); }, .016); }); pen.rect(-.06, y - .31, .12, .016); pen.rect(-.05, y - .31, .008, -.1); pen.rect(.042, y - .31, .008, -.1); pen.rect(-.065, y - .5, .13, .1, .015); }, (m, c) => { m.y = -1.25 * (1 - ease(c.p, .5, 3.6)) + Math.sin(c.t * .8) * .06; m.x = Math.sin(c.t * .35) * .07; m.py = 1.9; m.r = Math.sin(c.t * .6) * .05; }, { tint: "accent", res: 1.4 }),
    ...[[-1.05, 1.98, .9, .1], [1.5, 2.2, .7, -.08]].map(([x, y, s, v]) => float(x, -1.32, .5, 2.5, pen => { pen.rect(-.36 * s, y, .72 * s, .15 * s, .07 * s); pen.circle(-.1 * s, y + .14 * s, .15 * s); pen.circle(.12 * s, y + .11 * s, .11 * s); }, (m, c) => { m.x = Math.sin(c.t * .22 + x) * 1.6 * v; }, { tint: "pale" })),
    float(0, 1.18, .42, .4, pen => { pen.rect(-.36, .05, .72, .25, .05); pen.rect(-.3, .29, .6, .03, .01); pen.rect(-.01, .3, .02, .07); pen.rect(-.1, .355, .2, .014); pen.cut(() => { for (let i = 0; i < 6; i++) pen.rect(-.32 + i * .109, .15, .085, .1, .012); }); for (const x of [-.22, .22]) pen.circle(x, .045, .045); }, (m, c) => { const k = c.p * .55 + c.t * .2; m.x = Math.sin(k - 1.2) * 1.55; m.y = Math.abs(Math.sin(k * 14)) * .006; }, { tint: "accent", res: 1.6 }),
    float(0, -.05, .34, .4, pen => { pen.poly([[-.26, .24], [.28, .1], [-.2, .02], [-.1, .11]]); pen.cut(() => pen.line([[-.1, .115], [.26, .102]], .011)); }, (m, c) => { const k = ease(c.p, .9, 4.4), a = k * Math.PI * 1.15; m.py = .1; m.x = -2.2 + k * 4.2; m.y = .5 + Math.sin(a) * 1.55 + k * 1.75 + Math.sin(c.t * 1.1) * .035; m.z = Math.sin(k * 3.14) * .75; m.r = Math.cos(a) * .8 * (1 - k) + .12 * k + Math.sin(c.t * 1.1 + 1) * .04; m.s = clamp(c.p * 3 - 2.4) * 1.05; }, { res: 1.6 }),
  ],
};
