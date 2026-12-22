// 每件作品一個場景，主題都取自作品資料裡寫的流程與功能。
import { stockFor } from "../../../data/stocks";
import type { Act, Piece, SceneDef } from "../book";
import { seeded } from "../pen";
import { frond, leaf, plant, tower } from "./kit";
import { clamp, dot, ease, float, hop, pop } from "./moves";
import { browser, bubble, flower, frame, plinth, sieve } from "./parts";
import { gear } from "./robot";
const rays = (n: number, r0: number, r1: number, y = 0): NonNullable<SceneDef["emboss"]> => pen => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832; pen.line([[Math.cos(a) * r0, y + Math.sin(a) * r0], [Math.cos(a) * r1, y + Math.sin(a) * r1]], .012); } };
const grid = (step: number): NonNullable<SceneDef["emboss"]> => pen => { for (let x = -2.2; x < 2.25; x += step) pen.rect(x - .005, -1.4, .01, 2.8); for (let y = -1.4; y < 1.45; y += step) pen.rect(-2.2, y - .005, 4.4, .01); };
/** 題目圖片 → 對話 → 可以接續追問。 */
export const discord: SceneDef = {
  accent: "#f0a63a", show: 3.6, stock: stockFor("discord"), lamps: [{ x: 0, y: .8, z: -.86, power: .6 }, { x: -.5, y: .3, z: .1, power: .24 }], emboss: pen => { for (let i = 0; i < 7; i++) pen.path(c => c.roundRect(-2.1 + i * .16, -1.3 + i * .1, 4.2 - i * .32, 2.6 - i * .2, .3), .012); },
  pieces: [
    { kind: "v", z: -1.18, s: -1, beta: 81, w: 2.1, h: 2.3, tint: "stock", draw: pen => { pen.rect(-1.95, 0, 3.9, .09); bubble(pen, -1.18, .9, 1.4, .92, -1, [.9, .7, .82, .4]); bubble(pen, 1.2, 1.12, 1.36, .84, 1, [.6, .95, .75]); for (const x of [-1.5, -1.0, .95, 1.45]) pen.rect(x - .018, 0, .036, 1.2); bubble(pen, 1.46, .3, .9, .56, 1, [.9, .5]); bubble(pen, -1.62, .26, .7, .42, -1, [.8, .6]); } },
    { kind: "v", z: -.72, s: -1, beta: 80, w: 1.5, h: 2.32, draw: pen => {
      // 主角：一個大對話框，裡面是題目
      pen.rect(-1.12, .62, 2.24, 1.52, .3); pen.poly([[-.5, .66], [-.78, .02], [-.1, .66]]); pen.rect(-.95, 0, 1.9, .07); pen.rect(.3, 0, .07, .7); pen.rect(.66, 0, .07, .7);
      pen.cut(() => { pen.rect(-1.0, .74, 2.0, 1.28, .2); }); for (let i = 1; i < 13; i++) pen.rect(-1.0 + i * .154 - .003, .72, .006, 1.32); for (let i = 0; i < 8; i++) pen.rect(-1.02, .84 + i * .154, 2.04, .006);
      pen.path(c => { c.moveTo(-.38, 1.8); c.bezierCurveTo(-.4, 1.93, -.56, 1.93, -.58, 1.72); c.bezierCurveTo(-.6, 1.5, -.62, 1.26, -.64, 1.06); c.bezierCurveTo(-.66, .86, -.82, .86, -.84, .99); }, .075); pen.text("2x", .0, 1.22, .56, "500 "); pen.text("dx", .6, 1.22, .56, "500 ");
    } },
    { kind: "v", z: -.05, s: 1, beta: 77, w: 1.75, h: 1.02, draw: pen => { pen.rect(-1.55, 0, 3.1, .05); pen.mirror(() => { pen.rect(.86, 0, .03, .3); pen.rect(1.24, 0, .03, .3); }); } },
    ...plinth(.5, .13, .05, .72, 14), ...plinth(.4, .11, .14, .63, 12, .13), ...plinth(.3, .1, .22, .54, 9, .24),
    { kind: "v", z: .4, s: 1, beta: 80, lift: .34, w: .3, h: .36, res: 1.6, act: (m, c) => { m.y = hop(c.p, 0, .8) * .5 + Math.sin(c.t * 1.3) * .012; }, draw: pen => { pen.rect(-.24, 0, .48, .3, .05); pen.cut(() => { pen.poly([[-.16, .06], [-.05, .19], [.02, .11], [.08, .17], [.17, .06]]); pen.circle(.1, .22, .028); }); } },
    plant(-1.75, .92, .4, true), plant(1.72, .9, .46), plant(1.42, 1.08, .28, true), plant(-1.42, 1.08, .3),
    // 丟進圖片，跳出打字的三個點，答案一則一則冒出來。
    float(-1.05, .02, .5, 1.1, pen => { bubble(pen, 0, .3, .74, .62, 1, [.6, .9, .8, .4]); }, (m, c) => { m.py = .3; m.s = pop(c.p, .3, .7); m.r = Math.sin(c.t * .9) * .02; }), float(1.1, .02, .55, 1.0, pen => bubble(pen, 0, .24, .86, .5, -1, [.95, .7, .5]), (m, c) => { m.py = .24; m.s = pop(c.p, 2.2, .7); m.r = Math.sin(c.t * .9 + 2) * .02; }, { tint: "accent" }),
    ...[0, 1, 2].map(i => dot(-.2 + i * .2, -.6, .46, .062, (m, c) => { m.py = .46; m.y = Math.max(0, Math.sin(c.t * 3.4 + c.p * 5 - i * .8)) * .11; m.s = pop(c.p, 1.1 + i * .12, .5); }, { tint: "accent", key: "typing" })),
  ],
};
/** 篩：從粗到細，讓可疑的程式碼留下來。 */
export const sift: SceneDef = {
  accent: "#ef8f3a", show: 5, stock: stockFor("sift"), lamps: [{ x: .1, y: .95, z: -.84, power: .7 }, { x: 0, y: .5, z: -.1, power: .34 }], emboss: pen => { for (let r = .3; r < 2.6; r += .16) for (let i = 0; i < r * 26; i++) { const a = i / (r * 26) * 6.2832; pen.circle(Math.cos(a) * r, .1 + Math.sin(a) * r, .016); } },
  pieces: [
    { kind: "v", z: -1.16, s: -1, beta: 81, w: 2.1, h: 2.3, tint: "stock", draw: pen => { const rnd = seeded(4); pen.rect(-1.95, 0, 3.9, .08); for (let c = 0; c < 9; c++) { const x = -1.9 + c * .44, n = 9 + (rnd() * 6 | 0); pen.rect(x, 0, .022, .2 + n * .135); for (let i = 0; i < n; i++) { const w = .12 + rnd() * .2, ind = (i % 3) * .035; pen.rect(x + ind, .2 + i * .135, w, .055, .02); pen.rect(x, .218 + i * .135, ind + .02, .016); } } } },
    { kind: "v", z: -.74, s: -1, beta: 80, w: 1.3, h: 2.3, draw: pen => { frame(pen, 0, .12, 2.36, 2.12, .1, .03); pen.mirror(() => pen.rect(1.02, 0, .16, .2)); pen.rect(-1.18, 0, 2.36, .05); sieve(pen, 0, 1.18, .9, .046, .122, .11); for (let i = 0; i < 12; i++) pen.at(0, 1.18, () => pen.rect(.86, -.011, i % 3 ? .46 : .12, .022), 1, (i / 12) * 6.2832); for (const x of [-1.06, 1.06]) pen.rect(x - .04, .12, .08, 2.12); } },
    { kind: "v", z: .0, s: 1, beta: 79, w: 1.0, h: 1.2, tint: "stock", draw: pen => { sieve(pen, 0, .56, .5, .021, .057, .12); pen.poly([[-.3, 0], [.3, 0], [.22, .16], [-.22, .16]]); } },
    { kind: "v", z: .42, s: 1, beta: 77, w: 1.4, h: .7, tint: "pale", draw: pen => { pen.rect(-1.2, 0, 2.4, .035); pen.mirror(m => { sieve(pen, .86, .3, m > 0 ? .26 : .22, .011, .031, .14); pen.rect(.8, 0, .12, .1); }); } },
    ...plinth(.34, .1, .52, 1.0, 9),
    { kind: "v", z: .7, s: 1, beta: 82, lift: .1, w: .26, h: .5, res: 1.8, draw: pen => { pen.rect(-.18, 0, .36, .46, .02); pen.poly([[-.18, 0], [.18, 0], [.18, .03], [-.18, .03]]); pen.cut(() => { for (let i = 0; i < 6; i++) pen.rect(-.13, .36 - i * .055, [.2, .26, .14, .24, .18, .1][i], .02, .01); }); } },
    plant(-1.8, .5, .5), plant(-1.5, .82, .3, true), plant(1.82, .56, .4, true), plant(1.6, .9, .34),
    // 一把紙片穿過三層篩：大的先被擋下，可疑的留到最後。
    ...Array.from({ length: 15 }, (_, i) => { const big = i % 3, x = Math.sin(i * 2.4) * .5, y = 1.2 + Math.cos(i * 1.7) * .48, r = [.075, .042, .03][big], stop = [-.68, .1, .74][big], a = .2 + i * .17; return dot(x, -1.02, y, r, (m, c) => { const k = ease(c.p, a, a + 1 + big * .5), fall = clamp((c.p - a - .9 - big * .5) / .7), end = [.06, .06, .16][big] + (i % 2) * .05; m.py = y; m.z = (stop + 1.02) * k; m.x = big ? -x * k * .55 : 0; m.y = (big === 2 ? -.35 * k : big ? -.5 * k : 0) + (end - y + (big === 2 ? .35 : big ? .5 : 0)) * fall * fall; m.r = c.p * 2; m.s = clamp((c.p - a) * 5); }, { tint: big === 2 ? "accent" : big ? "pale" : "white", fall: 1, res: 1.6 }); }),
  ],
};
/** 4 × 4 棋盤：數字越大，樓越高。 */
const rise = (x: number, z: number): Act => (m, c) => { m.sy = Math.max(.01, pop(c.p, .2 + (1 - z) * .8 + (x + .8) * .35, .7)) + Math.sin(c.t * 1.2 + x * 3 + z * 2) * .018; };
const tile = (x: number, z: number, h: number, value: string): Piece[] => [{ kind: "stand", x, z, w: .2, h, turn: 0, res: 1.7, act: rise(x, z), draw: pen => { pen.rect(-.19, 0, .38, h, .02); const s = Math.min(.25, .52 / value.length); pen.cut(() => { pen.text(value, 0, h - .06 - s * .7, s, "500 "); for (let y = .05; y < h - .34; y += .06) for (let i = 0; i < 4; i++) pen.rect(-.14 + i * .076, y, .05, .032); }); } },
  // 鏤空的數字後面墊一張深色紙，才不會和後排的白紙混在一起。
  { kind: "stand", x, z: z - .035, w: .2, h, turn: 0, tint: "deep", act: rise(x, z), draw: pen => pen.rect(-.18, 0, .36, h - .012, .02) }];
export const rl: SceneDef = {
  accent: "#f0a030", show: 4.2, stock: stockFor("rl"), lamps: [{ x: 0, y: .9, z: -.92, power: .6 }, { x: 0, y: .2, z: -.4, power: .3 }], emboss: grid(.22),
  pieces: [
    { kind: "v", z: -1.2, s: -1, beta: 82, w: 2.1, h: 2.28, tint: "stock", draw: pen => {
      // 價值網路：四層節點，全部相連
      const cols: Array<[number, number]> = [[-1.6, 5], [-.55, 7], [.55, 7], [1.6, 4]], node = (c: number, i: number): [number, number] => [cols[c][0], .42 + (i + .5) * (1.75 / cols[c][1])];
      for (let c = 0; c < 3; c++) for (let i = 0; i < cols[c][1]; i++) for (let j = 0; j < cols[c + 1][1]; j++) if (Math.abs(i / cols[c][1] - j / cols[c + 1][1]) < .34) pen.line([node(c, i), node(c + 1, j)], .011);
      cols.forEach(([x, n], c) => { pen.rect(x - .014, 0, .028, 2.05); for (let i = 0; i < n; i++) { const [nx, ny] = node(c, i); pen.circle(nx, ny, .092); pen.cut(() => pen.circle(nx, ny, .045)); } }); pen.rect(-1.9, 0, 3.8, .08);
    } },
    { kind: "v", z: -.86, s: -1, beta: 80, w: 1.4, h: 2.2, draw: pen => { frame(pen, 0, .32, 2.2, 1.72, .1, .05); pen.rect(-1.1, 0, .12, .4); pen.rect(.98, 0, .12, .4); pen.rect(-1.1, 0, 2.2, .06); pen.text("2048", 0, 1.26, .84, "400 "); pen.rect(-1.02, 1.2, 2.04, .06); for (let i = 0; i < 40; i++) pen.rect(-1.0 + i * .051, .9, .014, .32); pen.rect(-1.02, .88, 2.04, .04); } },
    { kind: "flat", level: 0, draw: pen => { pen.rect(-1.02, -1.28, 2.04, 1.96, .05); pen.cut(() => { for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) pen.rect(-.95 + c * .485, -1.21 + r * .465, .445, .425, .03); }); } },
    ...tile(-.727, -.46, .74, "1024"), ...tile(-.242, -.46, .6, "256"), ...tile(.242, -.46, .5, "64"), ...tile(.727, -.46, .66, "512"),
    ...tile(-.727, .0, .5, "128"), ...tile(-.242, .0, .4, "32"), ...tile(.727, .0, .36, "16"), ...tile(-.727, .47, .36, "16"), ...tile(.242, .47, .32, "8"), ...tile(-.242, .94, .28, "4"), ...tile(.727, .94, .26, "2"),
    plant(-1.75, .3, .5, true), plant(-1.5, .72, .36), plant(1.74, .2, .44), plant(1.5, .7, .3, true),
    // 方塊一塊塊長出來，最後合成 2048。
    float(.242, .06, .24, .5, pen => { pen.rect(-.21, 0, .42, .42, .03); pen.cut(() => pen.text("2048", 0, .16, .15, "500 ")); }, (m, c) => { m.y = 1.5 * (1 - ease(c.p, 2.6, 3.1)) + hop(c.p, 3.1, 3.5) * .16 + Math.sin(c.t * 1.4) * .012; m.py = .2; m.s = c.p < 2.5 ? .001 : 1; }, { tint: "accent", res: 1.8 }),
    float(.242, .03, .24, .44, pen => pen.rect(-.2, 0, .4, .4, .03), (m, c) => { m.y = 1.5 * (1 - ease(c.p, 2.6, 3.1)) + hop(c.p, 3.1, 3.5) * .16 + Math.sin(c.t * 1.4) * .012; m.py = .2; m.s = c.p < 2.5 ? .001 : 1; }, { tint: "deep" }),
  ],
};
/** 網站：一層層視窗像舞台側幕，最裡面是店面。 */
export const website: SceneDef = {
  accent: "#efae3f", show: 4.2, stock: stockFor("website"), lamps: [{ x: 0, y: .7, z: -.95, power: .7 }, { x: 0, y: .6, z: -.4, power: .3 }], emboss: grid(.32),
  pieces: [
    { kind: "v", z: -1.24, s: -1, beta: 82, w: 1.9, h: 2.1, tint: "stock", draw: pen => { browser(pen, 0, .1, 3.5, 1.9, [[.02, .04, .3, .5], [.36, .04, .62, .2], [.36, .3, .28, .24], [.7, .3, .28, .24], [.02, .62, .96, .32]]); pen.rect(-1.75, 0, 3.5, .2); } },
    { kind: "v", z: -.98, s: -1, beta: 81, w: 1.5, h: 2.35, draw: pen => { pen.rect(-1.36, 0, 2.72, 2.26, .05); pen.cut(() => { pen.rect(-1.16, .1, 2.32, 1.82, .02); for (let i = 0; i < 3; i++) pen.circle(-1.2 + i * .1, 2.09, .03); pen.rect(-.8, 2.055, 1.9, .07, .035); for (let i = 0; i < 31; i++) { pen.rect(-1.31, .12 + i * .058, .1, .03); pen.rect(1.21, .12 + i * .058, .1, .03); } }); pen.rect(-1.36, 0, 2.72, .1); } },
    { kind: "v", z: -.66, s: -1, beta: 80, w: 1.1, h: 1.6, draw: pen => {
      // 店面：遮雨棚、櫥窗、門
      pen.rect(-.86, 0, 1.72, 1.28); pen.rect(-.92, 1.26, 1.84, .07); pen.poly([[-.5, 1.32], [0, 1.54], [.5, 1.32]]); pen.cut(() => { pen.circle(0, 1.4, .05); pen.rect(-.76, .16, .56, .5, .01); pen.rect(-.12, .02, .3, .66, .01); pen.rect(.27, .16, .5, .5, .01); for (let i = 0; i < 8; i++) pen.arch(-.72 + i * .206, .98, .1, .2); });
      for (const [a, b] of [[-.76, .56], [.27, .5]]) { for (let i = 1; i < 4; i++) pen.rect(a + b * i / 4 - .007, .16, .014, .5); pen.rect(a, .46, b, .014); } pen.rect(.02, .02, .014, .66); pen.rect(-.12, .3, .3, .014);
    } },
    { kind: "v", z: -.5, s: -1, beta: 84, w: .95, h: .95, draw: pen => { for (let i = 0; i < 13; i++) { const x = -.91 + i * .14; pen.rect(x, .72, .14, .17); pen.circle(x + .07, .72, .07, .06); } pen.cut(() => { for (let i = 0; i < 13; i += 2) pen.rect(-.9 + i * .14, .71, .12, .15); }); pen.mirror(() => pen.rect(.86, 0, .03, .8)); pen.rect(-.91, .87, 1.82, .035); } },
    ...plinth(1.05, .07, -.4, .3, 24), ...plinth(1.2, .035, .3, .56, 1),
    { kind: "v", z: .5, s: 1, beta: 76, w: 1.95, h: .9, draw: pen => { pen.rect(-1.7, 0, 3.4, .035); pen.mirror(m => { browser(pen, 1.42, .2, .6, m > 0 ? .42 : .5, [[.04, .06, .4, .4], [.52, .06, .44, .16], [.52, .3, .44, .16], [.04, .6, .92, .3]], .02); pen.rect(1.4, 0, .04, .25); }); } },
    { kind: "stand", x: .001, z: .02, w: .3, h: .3, lift: .1, turn: 0, res: 1.6, draw: pen => { pen.poly([[-.13, 0], [.13, 0], [.09, .22], [-.09, .22]]); pen.cut(() => { for (let i = 0; i < 3; i++) pen.rect(-.06, .07 + i * .045, .12, .016); }); } },
    plant(-1.0, .78, .36, true), plant(1.02, .8, .4, true), plant(-1.9, .1, .52), plant(1.92, .1, .5),
    // 游標滑到門口按一下，招牌亮起來，客人走進店裡。
    float(.9, .62, .24, .56, pen => { pen.path(q => { q.moveTo(-.1, .5); q.lineTo(-.1, .08); q.lineTo(-.01, .17); q.lineTo(.045, .04); q.lineTo(.115, .07); q.lineTo(.06, .2); q.lineTo(.19, .2); q.closePath(); }); }, (m, c) => { const k = ease(c.p, .4, 1.7), back = ease(c.p, 2.4, 3.6); m.x = -.82 * k + .7 * back + Math.sin(c.t * .6) * .1; m.y = .35 + .15 * hop(c.p, .4, 1.7) + Math.cos(c.t * .8) * .06; m.z = -.35 * k + .3 * back; m.py = .5; m.px = -.1; m.s = 1 - .22 * hop(c.p, 1.75, 2.05); }, { tint: "accent", res: 1.8 }),
    float(0, -.6, .5, 1.95, pen => { pen.rect(-.34, 1.52, .68, .24, .04); pen.cut(() => { for (let i = 0; i < 9; i++) for (const y of [1.548, 1.732]) pen.circle(-.29 + i * .0725, y, .011); }); pen.cut(() => pen.rect(-.24, 1.6, .48, .07, .02)); pen.rect(-.2, 1.615, .28, .04, .01); }, (m, c) => { m.py = 1.76; m.r = Math.sin(c.t * 1.2) * .03 + Math.sin((c.p - 2) * 9) * .16 * clamp(3.6 - c.p) * clamp((c.p - 1.9) * 6); m.s = pop(c.p, 1.9, .5); }, { tint: "accent", res: 1.5 }),
    ...[0, 1, 2].map(i => float(-1.55 + i * .1, .36 + i * .2, .14, .46, pen => { pen.circle(0, .36, .05); pen.path(q => { q.moveTo(-.062, .29); q.quadraticCurveTo(0, .33, .062, .29); q.lineTo(.045, 0); q.lineTo(.01, 0); q.lineTo(0, .11); q.lineTo(-.012, 0); q.lineTo(-.045, 0); q.closePath(); }); }, (m, c) => { const k = clamp((c.p * .3 + c.t * .09 + i / 3) % 1), w = clamp(k * 1.25); m.x = (1.55 - i * .1) * w; m.z = -(.7 + i * .2) * w * w; m.y = .1 * w + Math.abs(Math.sin(k * 40)) * .025; m.s = clamp(k * 9) * clamp((1 - k) * 7); }, { tint: i === 1 ? "deep" : "pale", key: "guest", res: 1.8 })),
  ],
};
/** 舞台、光束與一手展開的牌。 */
export const synk: SceneDef = {
  accent: "#f3b04c", show: 4, stock: stockFor("synk-atelier"), lamps: [{ x: 0, y: 1.0, z: -1.0, power: .9 }, { x: 0, y: .5, z: -.3, power: .4 }], emboss: rays(72, .5, 2.7, .3),
  pieces: [
    { kind: "v", z: -1.3, s: -1, beta: 83, w: 2.15, h: 2.32, tint: "stock", draw: pen => { for (let i = 0; i < 25; i++) { const a = .16 + i / 24 * (Math.PI - .32); pen.poly([[Math.cos(a - .018) * .3, .1 + Math.sin(a - .018) * .3], [Math.cos(a - .036) * 2.6, .1 + Math.sin(a - .036) * 2.6], [Math.cos(a + .036) * 2.6, .1 + Math.sin(a + .036) * 2.6], [Math.cos(a + .018) * .3, .1 + Math.sin(a + .018) * .3]]); } pen.circle(0, .1, .5); pen.rect(-2.05, 0, 4.1, .1); for (const r of [.9, 1.35, 1.8]) pen.ring(0, .1, r, .035, 0, Math.PI); } },
    { kind: "v", z: -.98, s: -1, beta: 81, w: 1.95, h: 2.2, draw: pen => {
      // 舞台拱門與燈具
      pen.rect(-1.72, 0, 3.44, .1); pen.path(c => { c.moveTo(-1.72, 0); c.lineTo(-1.72, 1.0); c.bezierCurveTo(-1.6, 2.5, 1.6, 2.5, 1.72, 1.0); c.lineTo(1.72, 0); c.lineTo(1.46, 0); c.lineTo(1.46, .96); c.bezierCurveTo(1.36, 2.12, -1.36, 2.12, -1.46, .96); c.lineTo(-1.46, 0); c.closePath(); });
      pen.cut(() => { for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI; pen.circle(Math.cos(a) * 1.585, 1.02 + Math.sin(a) * .985, .026); } pen.mirror(() => { for (let i = 0; i < 12; i++) pen.rect(1.53, .12 + i * .072, .12, .036, .01); }); });
      pen.mirror(() => { for (const [x, y] of [[.42, 1.86], [.9, 1.72]]) { pen.rect(x - .01, y - .06, .02, .14); pen.at(x, y - .06, () => { pen.poly([[-.05, 0], [.05, 0], [.085, -.15], [-.085, -.15]]); pen.cut(() => pen.rect(-.045, -.1, .09, .014)); }, 1, x * .3); } });
    } },
    { kind: "v", z: -.62, s: -1, beta: 80, w: 1.3, h: 1.62, draw: pen => {
      // 五張牌的扇形，牌面是雕花的窗
      pen.rect(-.66, 0, 1.32, .2, .02);
      pen.cut(() => { for (let i = 0; i < 11; i++) pen.arch(-.55 + i * .11, .03, .06, .11); });
    } },
    ...plinth(1.1, .11, -.5, .34, 30), ...plinth(.72, .1, -.45, .16, 22, .11),
    { kind: "v", z: .92, s: 1, beta: 76, w: 1.85, h: .5, tint: "deep", draw: pen => { pen.rect(-1.75, 0, 3.5, .13); const rnd = seeded(12); for (let i = 0; i < 30; i++) { const x = -1.7 + i * .117, h = .16 + rnd() * .07; pen.circle(x, h, .042); pen.rect(x - .055, 0, .11, h - .03, .04); if (i % 3 === 1) { const t = h + .12 + rnd() * .1; pen.line([[x + .04, h - .06], [x + .07, t]], .02); pen.rect(x + .052, t - .01, .036, .1, .016); } } } },
    // 五張牌一張張發開；台下的手燈一起揮。
    ...[-2, 2, -1, 1, 0].map((k, n) => float(0, -.66 + n * .026, .3, 1.8, pen => { pen.rect(-.235, .32, .47, 1.24, .045); pen.cut(() => pen.rect(-.19, .82, .38, .68, .02)); if (k === 0) flower(pen, 0, 1.16, .24, 8, .2); else { pen.poly([[0, .82], [.13, 1.16], [0, 1.5], [-.13, 1.16]]); pen.cut(() => pen.poly([[0, .94], [.07, 1.16], [0, 1.38], [-.07, 1.16]])); } pen.rect(-.19, 1.152, .38, .016); }, (m, c) => { const o = pop(c.p, .3 + n * .22, .9); m.py = -.75; m.r = -k * (.27 + Math.sin(c.t * .8) * .02 + c.look.x * .012) * o; m.y = (1 - ease(c.p, 0, .5)) * -.5 + (k === 0 ? .1 * o + Math.sin(c.t * 1.2) * .02 : 0); if (k === 0) m.s = 1 + .05 * o; }, { tint: k === 0 ? "accent" : "white", res: 1.2 })),
    ...Array.from({ length: 11 }, (_, i) => float(-1.6 + i * .32 || .001, .98, .06, .5, pen => { pen.rect(-.012, .1, .024, .2); pen.rect(-.026, .27, .052, .16, .026); }, (m, c) => { m.py = .1; m.r = Math.sin(c.t * 2.2 + c.p * 3.4 + i * .5) * .34; m.y = .03 * Math.sin(c.t * 2.2 + i); }, { tint: "accent", key: "stick", res: 1.6 })),
  ],
};
/** 預約：挑一格時段。月曆前是睡蓮與水。 */
export const weilspa: SceneDef = {
  accent: "#f0963c", show: 4, stock: stockFor("weilspa"), lamps: [{ x: 0, y: .85, z: -.92, power: .6 }, { x: 0, y: .25, z: .1, power: .22 }], emboss: pen => { for (const [x, y] of [[-1.3, -.6], [1.2, -.9], [.1, -.2]]) for (let r = .16; r < 1.3; r += .13) pen.ring(x, y, r, .013); },
  pieces: [
    { kind: "v", z: -1.22, s: -1, beta: 82, w: 2.1, h: 2.3, tint: "stock", draw: pen => { pen.rect(-1.95, 0, 3.9, .08); for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1; frond(pen, -1.75 + i * .58, 0, 1.75 + (i * 37 % 5) * .1, s * .22, 13, .17); } } },
    { kind: "v", z: -.84, s: -1, beta: 80, w: 1.5, h: 2.25, draw: pen => {
      pen.rect(-1.12, 0, 2.24, 2.12, .06); pen.mirror(() => { for (const x of [.35, .75]) { pen.rect(x - .03, 2.06, .06, .16, .03); } });
      pen.cut(() => { pen.rect(-1.0, 1.86, .5, .06, .03); pen.rect(.7, 1.86, .3, .06, .03); pen.rect(-1.04, 1.76, 2.08, .014); for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { const x = -.92 + c * .307, y = 1.58 - r * .27; if ((r === 0 && c < 2) || (r === 5 && c > 3)) continue; if (r === 2 && c === 4) { pen.circle(x, y, .125); continue; } if ((r * 5 + c * 3) % 4 === 0) { pen.rect(x - .105, y - .085, .21, .17, .02); } else { pen.rect(x - .105, y + .05, .21, .022, .01); pen.rect(x - .105, y - .02, .14, .022, .01); } } });
      pen.path(c => { c.moveTo(.255, 1.045); c.lineTo(.295, 1.0); c.lineTo(.37, 1.09); }, .03); pen.rect(.18, .99, .1, .03); pen.rect(.35, 1.03, .1, .03);
    } },
    { kind: "v", z: .02, s: 1, beta: 78, w: 1.3, h: .95, act: (m, c) => { m.s = .35 + .65 * pop(c.p, .3, 1.5) + Math.sin(c.t * .9) * .012; }, draw: pen => { flower(pen, 0, .36, .5, 13, .24); pen.cut(() => pen.rect(-1.3, -.4, 2.6, .4)); pen.rect(-.5, 0, 1.0, .14); pen.mirror(() => { leaf(pen, .3, .06, .85, .24, .22); leaf(pen, .3, .05, .7, .55, .22); pen.cut(() => pen.path(c => { c.moveTo(.42, .09); c.lineTo(1.0, .24); }, .013)); }); } },
    { kind: "v", z: .46, s: 1, beta: 77, w: .8, h: .5, tint: "pale", res: 1.3, act: (m, c) => { m.s = .2 + .8 * pop(c.p, .8, 1.3) + Math.sin(c.t * .9 + 1) * .014; }, draw: pen => { flower(pen, 0, .16, .3, 11, .14); pen.rect(-.45, 0, .9, .05); } },
    { kind: "flat", level: 0, draw: pen => { for (const [x, y, r] of [[-1.35, -.55, .34], [1.4, -.72, .3], [-1.0, -1.08, .2], [.82, -1.12, .24], [1.75, -.2, .18], [-1.86, -1.05, .17]]) { pen.circle(x, y, r); pen.cut(() => { pen.poly([[x, y], [x + r * 1.1, y + r * .22], [x + r * 1.1, y - r * .22]]); for (let i = 1; i < 11; i++) { const a = .2 + i / 11 * 5.9; pen.line([[x + Math.cos(a) * r * .25, y + Math.sin(a) * r * .25], [x + Math.cos(a) * r * .84, y + Math.sin(a) * r * .84]], .011); } }); } } },
    { kind: "stand", x: -1.4, z: .55, w: .24, h: .3, turn: .3, cross: true, lift: .02, res: 1.8, draw: pen => { flower(pen, 0, .1, .19, 9, .17); pen.cut(() => pen.rect(-.3, -.3, .6, .3)); pen.rect(-.1, 0, .2, .04); } },
    { kind: "stand", x: 1.36, z: .72, w: .24, h: .3, turn: .5, cross: true, lift: .02, res: 1.8, draw: pen => { flower(pen, 0, .1, .17, 9, .17); pen.cut(() => pen.rect(-.3, -.3, .6, .3)); pen.rect(-.1, 0, .2, .04); } },
    // 睡蓮打開，錦鯉繞著游，蜻蜓停在花上。
    ...[0, 1, 2, 3].map(i => float(0, .1, .3, .2, pen => { pen.path(q => { q.moveTo(.24, 0); q.bezierCurveTo(.14, .1, -.04, .07, -.13, .015); q.lineTo(-.27, .085); q.quadraticCurveTo(-.21, 0, -.27, -.085); q.lineTo(-.13, -.015); q.bezierCurveTo(-.04, -.07, .14, -.1, .24, 0); }); pen.poly([[.05, .05], [-.03, .13], [-.05, .04]]); pen.poly([[.05, -.05], [-.03, -.13], [-.05, -.04]]); }, (m, c) => { const a = c.t * .32 + c.p * .5 + i * 1.571, R = 1 + (i % 2) * .16, sx = i % 2 ? 1.62 : 1.2, x = Math.cos(a) * sx * R, z = .48 + Math.sin(a) * .62 * R; m.x = x; m.y = -z; m.r = Math.atan2(-Math.cos(a) * .62, -Math.sin(a) * sx) + Math.sin(c.t * 4 + i) * .1; }, { lie: true, lift: .05 + i * .004, tint: i % 2 ? "white" : "accent", key: "koi", res: 1.8, h: .2 })),
    float(.2, .16, .34, 1.35, pen => { pen.rect(-.012, .96, .024, .3, .012); pen.circle(0, 1.27, .03); pen.at(0, 1.2, () => { for (const a of [.12, -.3, Math.PI - .12, Math.PI + .3]) leaf(pen, 0, 0, .29, a, .16); }); }, (m, c) => { const k = ease(c.p, 1.6, 3.6); m.x = 1.5 * (1 - k) + Math.sin(c.t * .7) * .12; m.y = .5 * (1 - k) + Math.sin(c.t * 1.7) * .05; m.py = 1.2; m.r = -.5 + .2 * Math.sin(c.t * .9); m.yaw = Math.sin(c.t * 9 + c.p * 16) * .3; }, { tint: "accent", res: 1.8 }),
  ],
};
/** 手機和電腦之間的橋：文字從一邊走到另一邊。 */
export const clipboard: SceneDef = {
  accent: "#f2a93f", show: 4.4, stock: stockFor("clipboard"), lamps: [{ x: 0, y: .9, z: -.9, power: .6 }, { x: 0, y: .3, z: -.2, power: .3 }], emboss: pen => { for (let i = 0; i < 16; i++) pen.path(c => { c.moveTo(-2.2, -1.3 + i * .17); c.bezierCurveTo(-.8, -1.0 + i * .17, .8, -1.6 + i * .17, 2.2, -1.3 + i * .17); }, .012); },
  pieces: [
    { kind: "v", z: -1.2, s: -1, beta: 81, w: 1.5, h: 2.38, draw: pen => {
      // 主角：夾板
      pen.rect(-1.06, 0, 2.12, 2.18, .1); pen.rect(-.36, 2.02, .72, .24, .06); pen.circle(0, 2.24, .12); pen.cut(() => { pen.circle(0, 2.24, .055); pen.rect(-.26, 2.1, .52, .035, .017); pen.rect(-.92, .14, 1.84, 1.8, .03); }); pen.rect(-.8, .06, 1.6, 1.78, .02);
      pen.cut(() => { [.8, .95, .62, .9, .74, .98, .4].forEach((w, i) => pen.rect(-.66, 1.6 - i * .2, 1.3 * w, .07, .035)); });
    } },
    { kind: "v", z: -.62, s: -1, beta: 79, w: 2.1, h: 1.15, tint: "pale", draw: pen => {
      // 拱橋
      pen.path(c => { c.moveTo(-1.95, 0); c.bezierCurveTo(-1.3, .98, 1.3, .98, 1.95, 0); c.lineTo(1.72, 0); c.bezierCurveTo(1.1, .8, -1.1, .8, -1.72, 0); c.closePath(); }); pen.path(c => { c.moveTo(-1.95, .2); c.bezierCurveTo(-1.3, 1.14, 1.3, 1.14, 1.95, .2); }, .03);
      for (let i = 0; i <= 44; i++) { const t = i / 44, x = (1 - t) ** 3 * -1.95 + 3 * (1 - t) ** 2 * t * -1.3 + 3 * (1 - t) * t * t * 1.3 + t ** 3 * 1.95, y = 3 * (1 - t) * t * .98; pen.rect(x - .009, y - .04, .018, .24); } pen.rect(-1.95, 0, .24, .06); pen.rect(1.71, 0, .24, .06);
    } },
    { kind: "stand", x: -1.42, z: .12, w: .34, h: 1.02, turn: .22, res: 1.4, draw: pen => { pen.rect(-.27, 0, .54, 1.0, .07); pen.cut(() => { pen.rect(-.225, .1, .45, .8, .03); pen.circle(0, .05, .022); }); [.32, .24, .3].forEach((w, i) => pen.rect(-.225, .72 - i * .13, w + .05, .06)); pen.rect(-.225, .3, .45, .02); pen.rect(-.225, .1, .45, .1); pen.cut(() => { for (let i = 0; i < 7; i++) pen.rect(-.19 + i * .057, .125, .035, .045); }); } },
    { kind: "stand", x: 1.22, z: .1, w: .78, h: .98, turn: -.18, res: 1.3, draw: pen => { pen.rect(-.7, .12, 1.4, .84, .05); pen.poly([[-.12, .2], [.12, .2], [.16, .03], [-.16, .03]]); pen.rect(-.3, 0, .6, .045, .01); pen.cut(() => { pen.rect(-.64, .19, 1.28, .71, .015); }); pen.rect(-.64, .74, 1.28, .025); [.85, .6, .95, .45].forEach((w, i) => pen.rect(-.65, .63 - i * .12, w * 1.1, .055)); } },
    { kind: "flat", level: 0, draw: pen => { pen.rect(.66, -.78, 1.16, .32, .03); pen.cut(() => { for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) pen.rect(.7 + c * .078, -.75 + r * .07, .056, .048, .006); }); pen.rect(-1.9, -.98, .62, .4, .02); pen.cut(() => { for (let i = 0; i < 4; i++) pen.rect(-1.84, -.68 - i * .078, [.46, .38, .5, .26][i], .03, .015); }); } },
    { kind: "v", z: .44, s: 1, beta: 78, w: .5, h: .46, res: 1.6, draw: pen => { pen.circle(0, .22, .2); pen.rect(-.2, 0, .4, .04); pen.cut(() => { pen.circle(0, .22, .155); }); pen.rect(-.008, .22, .016, .13); pen.line([[0, .22], [.085, .17]], .016); for (let i = 0; i < 12; i++) pen.at(0, .22, () => pen.rect(.125, -.006, .035, .012), 1, i / 12 * 6.2832); } },
    plant(-1.95, .74, .4), plant(1.98, .86, .36, true), plant(.5, .98, .26, true),
    // 一張張紙條走過橋，從手機到電腦。
    ...[0, 1, 2, 3].map(i => float(0, -.54, .17, .4, pen => { pen.rect(-.13, 0, .26, .32, .02); pen.cut(() => { for (let k = 0; k < 4; k++) pen.rect(-.09, .24 - k * .058, [.18, .13, .17, .08][k], .024, .01); }); }, (m, c) => { const k = (c.p * .23 + c.t * .1 + i / 4) % 1, x = -1.75 + k * 3.5; m.x = x; m.y = .12 + .78 * (1 - (x / 1.95) ** 2) + Math.abs(Math.sin(k * 44)) * .035; m.r = -x * .2 + Math.sin(k * 44) * .06; m.s = clamp(k * 9) * clamp((1 - k) * 9); }, { tint: i % 2 ? "white" : "accent", key: "note", res: 1.8 })),
  ],
};
/** 從版面裡拿走幾塊，留下想看的部分。 */
const layout: Array<[number, number, number, number]> = [[.0, 0, .62, .2], [.68, 0, .32, .42], [0, .27, .28, .3], [.34, .27, .28, .3], [0, .64, .62, .36], [.68, .5, .32, .5]];
export const remover: SceneDef = {
  accent: "#f3b445", show: 4.6, stock: stockFor("element-remover"), lamps: [{ x: .3, y: .9, z: -.95, power: .8 }, { x: -.2, y: .4, z: -.2, power: .26 }], emboss: grid(.24),
  pieces: [
    { kind: "v", z: -1.24, s: -1, beta: 82, w: 2.0, h: 2.35, tint: "stock", draw: pen => { browser(pen, 0, .06, 3.7, 2.2, [[.02, .03, .3, .9], [.36, .03, .3, .42], [.7, .03, .28, .42], [.36, .52, .62, .4]]); for (let i = 0; i < 16; i++) { pen.rect(-1.75, .16 + i * .115, 3.5, .018); } pen.rect(-1.85, 0, 3.7, .1); } },
    { kind: "v", z: -.86, s: -1, beta: 80, w: 1.5, h: 2.12, draw: pen => { browser(pen, 0, .06, 2.6, 2.0, layout); pen.rect(-1.3, 0, 2.6, .1);
      // 留下來的內容：圖與文字
      pen.rect(-1.25, .98, .78, .56); pen.cut(() => { pen.poly([[-1.2, 1.02], [-1.0, 1.32], [-.86, 1.14], [-.74, 1.26], [-.54, 1.02]]); pen.circle(-.68, 1.42, .05); }); for (let i = 0; i < 7; i++) pen.rect(-1.25, .16 + i * .09, [1.4, 1.5, 1.2, 1.45, 1.3, 1.5, .9][i], .04); } },
    // 選取框
    { kind: "v", z: -.5, s: -1, beta: 81, w: 1.35, h: 1.72, tint: "stock", draw: pen => { pen.rect(.42, .06, .78, .06); for (const [x, y, w, h] of [[.4, .5, .82, 1.02]] as const) { for (let i = 0; i < 12; i++) { pen.rect(x + i * w / 12, y, w / 12 * .62, .03); pen.rect(x + i * w / 12, y + h - .03, w / 12 * .62, .03); } for (let i = 0; i < 15; i++) { pen.rect(x, y + i * h / 15, .03, h / 15 * .62); pen.rect(x + w - .03, y + i * h / 15, .03, h / 15 * .62); } pen.rect(x + .008, y, .011, h); pen.rect(x + w - .02, y, .011, h); pen.rect(x, y + .008, w, .011); pen.rect(x, y + h - .02, w, .011); for (const a of [x, x + w - .07]) for (const b of [y, y + h - .07]) pen.rect(a - .005, b - .005, .085, .085); pen.rect(x + .1, 0, .03, y + .02); pen.rect(x + w - .13, 0, .03, y + .02); } pen.rect(-.1, 0, 1.3, .04); } },
    // 被拿下來的版塊，放在頁面上
    { kind: "flat", level: 0, draw: pen => { pen.at(-1.35, -.6, () => { pen.rect(-.4, -.26, .8, .52, .02); pen.cut(() => { for (let i = 0; i < 4; i++) pen.rect(-.33, .13 - i * .1, [.6, .5, .64, .3][i], .04, .02); }); }, 1, .2); pen.at(1.3, -.75, () => { pen.rect(-.36, -.42, .72, .84, .02); pen.cut(() => { pen.rect(-.29, .02, .58, .33, .01); for (let i = 0; i < 4; i++) pen.rect(-.29, -.08 - i * .085, [.58, .5, .56, .3][i], .035, .017); }); }, 1, -.26); pen.at(-.45, -1.12, () => { pen.rect(-.34, -.15, .68, .3, .02); pen.cut(() => { pen.rect(-.28, -.02, .4, .05, .02); pen.rect(-.28, -.1, .26, .04, .02); }); }, 1, -.1); } },
    plant(-1.95, .1, .5), plant(1.95, .12, .44, true),
    // 游標把擋在畫面上的那一塊整片撕掉。
    float(.81, -.46, .42, 1.6, pen => { pen.rect(-.36, .54, .72, .94, .02); pen.cut(() => { pen.circle(.26, 1.39, .05); pen.rect(-.28, 1.12, .44, .06, .03); pen.rect(-.28, 1.0, .56, .035, .017); pen.rect(-.28, .92, .48, .035, .017); pen.rect(-.24, .64, .48, .14, .03); }); pen.line([[.235, 1.365], [.285, 1.415]], .014); pen.line([[.285, 1.365], [.235, 1.415]], .014); }, (m, c) => { const k = clamp((c.p - 1.7) / 1.7); m.py = 1.4; m.px = .26; m.r = -.16 * hop(c.p, 1.3, 1.9) - k * k * 2.6; m.x = k * .75; m.z = k * 1.3; m.y = .5 * Math.sin(k * 2.2) - 1.5 * k * k; m.s = 1 - ease(k, .72, 1); }, { tint: "accent", res: 1.4 }),
    float(-.1, .32, .24, .56, pen => { pen.path(q => { q.moveTo(-.1, .5); q.lineTo(-.1, .08); q.lineTo(-.01, .17); q.lineTo(.045, .04); q.lineTo(.115, .07); q.lineTo(.06, .2); q.lineTo(.19, .2); q.closePath(); }); }, (m, c) => { const k = ease(c.p, .2, 1.3), b = ease(c.p, 2.4, 4.2); m.x = 1.24 * k - 1.1 * b + Math.sin(c.t * .6) * .08; m.y = .3 + .62 * k - .62 * b + Math.cos(c.t * .8) * .05; m.z = -.65 * k + .65 * b; m.px = -.1; m.py = .5; m.s = 1.35 * (1 - .22 * hop(c.p, 1.3, 1.65)); }, { tint: "accent", res: 1.8 }),
  ],
};
/** 兩個側臉對話，中間是整理好的結構。 */
const face: NonNullable<SceneDef["emboss"]> = pen => { pen.path(c => { c.moveTo(.95, 0); c.lineTo(.93, .3); c.bezierCurveTo(.88, .44, .82, .46, .72, .46); c.bezierCurveTo(.6, .46, .5, .44, .46, .52); c.bezierCurveTo(.44, .56, .48, .6, .47, .64); c.bezierCurveTo(.43, .66, .43, .7, .46, .72); c.bezierCurveTo(.42, .75, .42, .8, .45, .83); c.bezierCurveTo(.42, .87, .33, .9, .32, .94); c.bezierCurveTo(.34, 1.02, .42, 1.12, .43, 1.22); c.bezierCurveTo(.42, 1.3, .4, 1.36, .42, 1.46); c.bezierCurveTo(.48, 1.82, .82, 2.02, 1.18, 1.98); c.bezierCurveTo(1.62, 1.92, 1.84, 1.58, 1.78, 1.2); c.bezierCurveTo(1.74, .92, 1.56, .8, 1.54, .56); c.bezierCurveTo(1.53, .36, 1.6, .16, 1.66, 0); c.closePath(); }); };
export const character: SceneDef = {
  accent: "#eda63f", show: 4, stock: stockFor("character"), lamps: [{ x: 0, y: 1.0, z: -1.0, power: .9 }, { x: 0, y: .3, z: -.1, power: .3 }], emboss: pen => { for (let i = 0; i < 15; i++) pen.rect(-2.1, -1.35 + i * .19, 4.2 - (i * 7 % 5) * .3, .035, .017); },
  pieces: [
    { kind: "v", z: -1.24, s: -1, beta: 82, w: 2.1, h: 2.3, tint: "stock", draw: pen => { pen.rect(-1.9, 0, 3.8, .08); const rnd = seeded(8); for (let i = 0; i < 11; i++) { const x = -1.8 + i * .33, h = 1.2 + rnd() * .9; pen.rect(x, 0, .03, h); for (let y = .2; y < h; y += .17) { const w = .1 + rnd() * .17; pen.rect(x, y, w, .07, .03); } } } },
    { kind: "v", z: -.82, s: -1, beta: 80, w: 1.9, h: 2.12, draw: pen => { pen.mirror(m => { face(pen); pen.cut(() => { const rows = m > 0 ? [.5, .62, .4, .66, .55, .3, .48] : [.36, .6, .66, .44, .6, .52, .34]; rows.forEach((w, i) => pen.rect(.86 + (i % 3) * .05, 1.7 - i * .13, w, .05, .025)); pen.path(c => { c.moveTo(.5, 1.22); c.quadraticCurveTo(.58, 1.27, .66, 1.21); }, .014); }); }); pen.rect(-1.7, 0, 3.4, .1); } },
    { kind: "v", z: -.2, s: 1, beta: 79, w: 1.2, h: 1.28, tint: "stock", draw: pen => {
      // 大括號：把對話收成欄位
      pen.mirror(() => { pen.path(c => { c.moveTo(.3, 1.1); c.bezierCurveTo(.56, 1.1, .3, .66, .56, .6); c.bezierCurveTo(.3, .54, .56, .1, .3, .1); }, .075, "butt"); pen.rect(.22, .02, .14, .12); }); pen.rect(-.36, 0, .72, .07); pen.rect(-.03, 0, .06, .3);
    } },
    ...plinth(.62, .09, -.1, .5, 18),
    { kind: "stand", x: -1.3, z: .5, w: .4, h: .56, turn: .2, act: (m, c) => { m.r = Math.sin(c.t * 1.1) * .04; m.s = 1 + .14 * hop(c.p, .3, .8); }, res: 1.5, tint: "pale", draw: pen => { bubble(pen, 0, .16, .66, .36, -1, [.9, .6]); pen.rect(-.015, 0, .03, .2); pen.rect(-.1, 0, .2, .014); } },
    { kind: "stand", x: 1.3, z: .46, w: .4, h: .62, turn: -.2, act: (m, c) => { m.r = Math.sin(c.t * 1.1 + 2) * .04; m.s = 1 + .14 * hop(c.p, .9, 1.4); }, res: 1.5, tint: "pale", draw: pen => { bubble(pen, 0, .18, .7, .4, 1, [.7, .95, .4]); pen.rect(-.015, 0, .03, .22); pen.rect(-.1, 0, .2, .014); } },
    plant(-1.9, .74, .4, true), plant(1.92, .78, .46), plant(-.86, 1.0, .26), plant(.9, 1.02, .26, true),
    // 兩邊的話飛進中間，排成一欄一欄。
    ...[0, 1, 2, 3].map(i => float(0, -.15, .24, 1.05, pen => { pen.rect(-.2, .3 + i * .19, .4, .115, .02); pen.cut(() => { pen.rect(-.17, .335 + i * .19, .09, .045); pen.rect(-.05, .335 + i * .19, .22 - i * .03, .045); }); }, (m, c) => { const side = i % 2 ? 1 : -1, k = pop(c.p, .5 + i * .55, 1), f = 1 - k; m.x = side * 1.05 * f; m.y = (1.0 - i * .19) * f + Math.abs(f) * .3; m.py = .35 + i * .19; m.r = side * f * 1.1; m.s = clamp((c.p - .4 - i * .55) * 4) * (1 + Math.sin(c.t * 1.5 + i) * .015); }, { tint: i % 2 ? "white" : "accent", res: 1.6 })),
  ],
};
/** 即時視覺：一隻眼睛，外圈是偵測框。 */
export const nyx: SceneDef = {
  accent: "#f0a23a", show: 4, stock: stockFor("nyx"), lamps: [{ x: 0, y: 1.05, z: -1.0, power: 1 }, { x: 0, y: .7, z: -.5, power: .3 }], emboss: pen => { for (let r = .4; r < 2.6; r += .3) pen.ring(0, .3, r, .012); for (let i = 0; i < 90; i++) pen.at(0, .3, () => pen.rect(1.6, -.004, i % 5 ? .06 : .14, .01), 1, i / 90 * 6.2832); },
  pieces: [
    { kind: "v", z: -1.26, s: -1, beta: 82, w: 2.1, h: 2.34, tint: "stock", draw: pen => { pen.rect(-1.9, 0, 3.8, .09); pen.rect(-.14, 0, .28, .22); pen.mirror(() => tower(pen, 1.5, .5, .6, { cols: 5, rows: 6, style: "band", foot: .1 })); } },
    { kind: "v", z: -.86, s: -1, beta: 80, w: 1.95, h: 2.05, draw: pen => {
      const lid = (k: number) => (c: CanvasRenderingContext2D) => { c.moveTo(-1.7 * k, 1.12); c.bezierCurveTo(-.95 * k, 1.12 + .98 * k, .95 * k, 1.12 + .98 * k, 1.7 * k, 1.12); c.bezierCurveTo(.95 * k, 1.12 - .9 * k, -.95 * k, 1.12 - .9 * k, -1.7 * k, 1.12); };
      pen.path(lid(1)); pen.cut(() => pen.path(lid(.86))); pen.poly([[-.32, 0], [.32, 0], [.2, .5], [-.2, .5]]); pen.rect(-.9, 0, 1.8, .07);
      
      for (let i = 0; i < 15; i++) { const t = i / 14 * 2 - 1, x = t * 1.35, y = 1.12 + .73 * (1 - t * t * .93); pen.at(x, y - .01, () => leaf(pen, 0, 0, .2, 0, .12), 1, Math.PI / 2 - t * .75); }
      pen.mirror(() => pen.rect(.55, 1.09, .95, .05));
    } },
    { kind: "v", z: -.42, s: -1, beta: 82, w: 1.2, h: 1.95, tint: "stock", draw: pen => { pen.mirror(() => { pen.rect(.82, 1.52, .3, .045); pen.rect(1.08, 1.27, .045, .3); pen.rect(.82, .48, .3, .045); pen.rect(1.08, 0, .045, .76); pen.rect(1.09, .7, .012, .6); }); pen.rect(-1.12, 0, 2.24, .05); } },
    ...plinth(.5, .1, -.1, .5, 15),
    { kind: "v", z: .16, s: 1, beta: 80, lift: .1, w: .5, h: .56, res: 1.5, draw: pen => { pen.ring(0, .27, .2, .05); pen.rect(-.03, 0, .06, .1); pen.rect(-.16, 0, .32, .03); pen.circle(0, .27, .085); pen.cut(() => pen.circle(0, .27, .04)); pen.ring(0, .27, .13, .012); for (let i = 0; i < 6; i++) pen.at(0, .27, () => pen.rect(.07, -.006, .12, .012), 1, i / 6 * 6.2832); } },
    plant(-1.7, .4, .46), plant(-1.36, .8, .3, true), plant(1.7, .44, .4, true), plant(1.4, .84, .36),
    // 眼睛跟著指標看，掃描線上下走，外圈慢慢轉。
    float(0, -1.24, 1.2, 2.34, pen => { gear(pen, 0, 1.16, 1.06, 72, 0, .1); pen.ring(0, 1.16, .8, .02); pen.ring(0, 1.16, .62, .02); for (let i = 0; i < 24; i++) pen.at(0, 1.16, () => pen.rect(.58, -.006, .42, .012), 1, i / 24 * 6.2832); }, (m, c) => { m.py = 1.16; m.r = c.t * .1 + c.p * .35; }, { tint: "stock" }),
    float(0, -.8, .66, 1.8, pen => { pen.circle(0, 1.12, .6); pen.cut(() => { for (let i = 0; i < 48; i++) pen.at(0, 1.12, () => pen.poly([[.3, -.004], [.53, -.015], [.53, .015], [.3, .004]]), 1, i / 48 * 6.2832); pen.circle(0, 1.12, .23); }); pen.ring(0, 1.12, .6, .03); }, (m, c) => { m.py = 1.12; m.x = c.look.x * .34; m.y = -c.look.y * .1; m.r = -c.t * .14; m.s = 1 + .1 * hop(c.p, .4, 1.2); }),
    float(0, -.76, .3, 1.42, pen => { pen.circle(0, 1.12, .235); pen.cut(() => pen.circle(.08, 1.2, .05)); }, (m, c) => { m.py = 1.12; m.x = c.look.x * .4; m.y = -c.look.y * .12; m.s = 1 - .3 * hop(c.p, .4, 1.4) + Math.sin(c.t * .9) * .05; }, { tint: "accent", res: 1.4 }),
    float(0, -.36, 1.1, .34, pen => { pen.rect(-1.04, .3, 2.08, .018); pen.poly([[-1.08, .27], [-1.0, .309], [-1.08, .348]]); pen.poly([[1.08, .27], [1.0, .309], [1.08, .348]]); }, (m, c) => { m.y = .2 + 1.2 * (.5 - .5 * Math.cos(c.p * 1.5708 * 2 + c.t * .7)); }, { tint: "accent", res: 1.4 }),
  ],
};
