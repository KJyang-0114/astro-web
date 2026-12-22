import { stockFor } from "../../../data/stocks";
import type { SceneDef } from "../book";
import type { Pen } from "../pen";
import { ease, float, pop } from "./moves";
import { frond, plant } from "./kit";
/** 齒輪或鐘面：外齒、輻條、細刻度。 */
export function gear(pen: Pen, x: number, y: number, r: number, teeth: number, spokes: number, rim = .2, turn = 0) {
  pen.circle(x, y, r); for (let i = 0; i < teeth; i++) pen.at(x, y, () => pen.poly([[r * .97, -r * 1.5 / teeth], [r * 1.09, -r * .95 / teeth], [r * 1.09, r * .95 / teeth], [r * .97, r * 1.5 / teeth]]), 1, turn + (i / teeth) * Math.PI * 2);
  pen.cut(() => pen.circle(x, y, r * (1 - rim))); for (let i = 0; i < spokes; i++) pen.at(x, y, () => pen.poly([[0, -r * .07], [r * (1 - rim * .8), -r * .035], [r * (1 - rim * .8), r * .035], [0, r * .07]]), 1, turn + (i / spokes) * Math.PI * 2);
  pen.circle(x, y, r * .24); pen.cut(() => { pen.circle(x, y, r * .11); const n = Math.round(teeth * 1.5); for (let i = 0; i < n; i++) pen.at(x, y, () => pen.rect(r * (1 - rim * .68), -r * .012, r * rim * .36, r * .024), 1, (i / n) * Math.PI * 2); });
}
const vents = (pen: Pen, x: number, y: number, w: number, n: number, gap: number, t: number) => pen.cut(() => { for (let i = 0; i < n; i++) pen.rect(x - w / 2 + i * .012, y + i * gap, w - i * .024, t, t / 2); });
export const robot: SceneDef = {
  accent: "#e2653a", show: 4.2, stock: stockFor("robot"), lamps: [{ x: 0, y: .95, z: -.8, power: .75 }, { x: 0, y: .4, z: .02, power: .3 }],
  emboss: pen => { for (let r = .7; r < 2.8; r += .23) pen.ring(0, .1, r, .012); for (let i = 0; i < 60; i++) pen.at(0, .1, () => pen.rect(1.39, -.004, .2, .012), 1, i / 60 * 6.2832); },
  pieces: [
    { kind: "v", z: -1.12, s: -1, beta: 82, w: 2.12, h: 2.3, tint: "stock", draw: pen => { pen.rect(-1.95, 0, 3.9, .12); pen.rect(-1.5, 0, .1, .5); pen.rect(1.45, 0, .1, .5); pen.rect(-.06, 0, .12, .5); } },
    { kind: "v", z: -.66, s: -1, beta: 80, w: 1.7, h: 2.2, draw: pen => {
      pen.mirror(m => {
        // 胸廓、斜方、肩關節與上臂
        pen.path(c => { c.moveTo(0, 0); c.lineTo(.46, 0); c.lineTo(.5, .3); c.bezierCurveTo(.62, .62, .74, .8, .72, 1.02); c.bezierCurveTo(.62, 1.2, .32, 1.24, .17, 1.34); c.lineTo(.15, 1.5); c.lineTo(0, 1.5); c.closePath(); });
        if (m > 0) return; pen.circle(.87, 1.0, .235); pen.poly([[.74, .96], [1.04, .98], [1.1, .42], [.86, .4]]); pen.circle(.98, .4, .13); pen.poly([[.86, .4], [1.1, .4], [1.02, 0], [.84, 0]]);
        pen.cut(() => { pen.ring(.87, 1.0, .165, .014, .3, 5.6); pen.ring(.87, 1.0, .12, .012, -1.2, 3.6); pen.circle(.87, 1.0, .05); pen.ring(.98, .4, .085, .012, .4, 5.4); pen.circle(.98, .4, .026); for (let i = 0; i < 6; i++) pen.rect(.89 + i * .004, .56 + i * .042, .15, .014, .007); pen.path(c => { c.moveTo(.66, .84); c.bezierCurveTo(.6, .66, .5, .5, .44, .3); }, .012); pen.path(c => { c.moveTo(.6, 1.1); c.bezierCurveTo(.45, 1.16, .32, 1.18, .24, 1.23); }, .011); });
      });
      vents(pen, 0, 1.365, .2, 5, .027, .011);
    } },
    { kind: "v", z: -.4, s: -1, beta: 81, w: .8, h: 1.2, draw: pen => {
      // 胸甲：核心圓窗與散熱片
      pen.path(c => { c.moveTo(-.34, 0); c.lineTo(-.38, .3); c.bezierCurveTo(-.5, .6, -.6, .72, -.56, .92); c.bezierCurveTo(-.4, 1.04, -.16, 1.02, 0, 1.12); c.bezierCurveTo(.16, 1.02, .4, 1.04, .56, .92); c.bezierCurveTo(.6, .72, .5, .6, .38, .3); c.lineTo(.34, 0); c.closePath(); });
      pen.cut(() => { pen.circle(0, .72, .2); pen.mirror(() => { for (let i = 0; i < 5; i++) pen.path(c => { c.moveTo(.27, .86 - i * .065); c.quadraticCurveTo(.38, .87 - i * .065, .47 - i * .016, .84 - i * .062); }, .015); }); for (let i = 0; i < 7; i++) pen.rect(-.2 + i * .008, .1 + i * .046, .4 - i * .016, .016, .008); });
      for (let i = 0; i < 24; i++) pen.at(0, .72, () => pen.rect(.1, -.004, .11, .008), 1, i / 24 * 6.2832); pen.ring(0, .72, .11, .022); pen.circle(0, .72, .05);
    } },
    { kind: "deck", w: .78, h: .1, z0: -.2, z1: .52 }, { kind: "v", z: .528, s: -1, beta: 88, w: .77, h: .12, res: 1.5, draw: pen => { pen.rect(-.77, 0, 1.54, .12); pen.cut(() => { for (let i = 0; i < 26; i++) pen.rect(-.74 + i * .0575, .03, .036, .055, .01); }); } },
    { kind: "v", z: .3, s: 1, beta: 78, lift: .1, w: .72, h: .62, tint: "pale", res: 1.5, draw: pen => { pen.rect(-.66, 0, 1.32, .035); frond(pen, -.04, 0, .56, -.1, 9, .27); pen.mirror(m => { frond(pen, .2, 0, m > 0 ? .4 : .46, .12, 8, .27); frond(pen, .42, 0, m > 0 ? .34 : .27, .14, 7, .28); }); } },
    { kind: "flat", level: 0, draw: pen => { pen.at(0, .1, () => { gear(pen, 0, 0, 1.24, 60, 0, .09); pen.cut(() => pen.circle(0, 0, 1.12)); pen.ring(0, 0, 1.03, .03); }); } },
    plant(-1.9, .5, .56), plant(-1.62, .86, .36, true), plant(1.72, .62, .46, true), plant(1.98, .86, .4),
    // 齒輪互相咬合，頭跟著指標看，右手會打招呼。
    float(0, -1.14, 1.2, 2.34, pen => gear(pen, 0, 1.14, 1.04, 48, 12, .16), (m, c) => { m.py = 1.14; m.r = c.t * .16 + c.p * .5; }, { tint: "stock" }),
    float(-1.45, -1.18, .62, 1.24, pen => gear(pen, 0, .6, .54, 28, 6, .22, .06), (m, c) => { m.py = .6; m.r = -(c.t * .16 + c.p * .5) * 48 / 28; }, { tint: "accent" }), float(1.5, -1.18, .55, 1.2, pen => gear(pen, 0, .62, .48, 24, 5, .24), (m, c) => { m.py = .62; m.r = -(c.t * .16 + c.p * .5) * 2; }, { tint: "accent" }),
    float(0, -.6, .4, 2.25, pen => {
      // 頭：修長的頭盔，一整條百葉視窗
      pen.path(c => { c.moveTo(-.13, 1.49); c.bezierCurveTo(-.2, 1.55, -.27, 1.66, -.275, 1.82); c.bezierCurveTo(-.28, 2.04, -.16, 2.19, 0, 2.19); c.bezierCurveTo(.16, 2.19, .28, 2.04, .275, 1.82); c.bezierCurveTo(.27, 1.66, .2, 1.55, .13, 1.49); c.closePath(); });
      pen.mirror(() => { pen.circle(.272, 1.81, .062); pen.rect(.262, 1.81, .012, .34); });
      pen.cut(() => {
        pen.path(c => { c.moveTo(-.215, 1.9); c.bezierCurveTo(-.1, 1.935, .1, 1.935, .215, 1.9); c.bezierCurveTo(.225, 1.85, .22, 1.81, .2, 1.775); c.bezierCurveTo(.1, 1.75, -.1, 1.75, -.2, 1.775); c.bezierCurveTo(-.22, 1.81, -.225, 1.85, -.215, 1.9); });
        pen.mirror(() => { pen.ring(.272, 1.81, .036, .01); pen.path(c => { c.moveTo(.045, 2.12); c.bezierCurveTo(.1, 2.1, .16, 2.04, .185, 1.96); }, .009); pen.path(c => { c.moveTo(.18, 1.72); c.bezierCurveTo(.17, 1.65, .13, 1.6, .09, 1.56); }, .009); });
        for (let i = 0; i < 4; i++) pen.rect(-.045 + i * .006, 1.6 + i * .022, .09 - i * .012, .009, .004);
      });
      for (let i = 0; i < 4; i++) pen.rect(-.23, 1.788 + i * .032, .46, .012);
    }, (m, c) => { m.py = 1.5; m.yaw = c.look.x * .55 + Math.sin(c.t * .5) * .12; m.r = -c.look.x * .07 + Math.sin(c.p * 5.2) * .13 * ease(c.p, .5, 1) * (1 - ease(c.p, 3.2, 4)); m.y = Math.sin(c.t * 1.3) * .008; }, { res: 1.1 }),
    ...[-.1, .1].map(x => float(0, -.57, .16, 1.92, pen => pen.circle(x, 1.836, .034), (m, c) => { m.x = c.look.x * .07; m.py = 1.836; m.sy = 1 - .92 * Math.max(0, Math.sin(c.t * 1.1 + c.p * 1.4) - .97) / .03; m.y = -c.look.y * .012; }, { tint: "accent", res: 1.6 })),
    float(.86, -.7, .5, 1.3, pen => { pen.circle(0, 1.0, .225); pen.poly([[-.12, 1.0], [.13, 1.0], [.11, .42], [-.1, .42]]); pen.circle(0, .4, .125); pen.poly([[-.1, .4], [.1, .4], [.07, .1], [-.07, .1]]); pen.circle(0, .1, .1); for (const [x, a] of [[-.08, -.25], [0, 0], [.08, .25]]) pen.at(x, .06, () => pen.rect(-.024, -.17, .048, .17, .02), 1, a); pen.cut(() => { pen.ring(0, 1.0, .155, .014, .3, 5.6); pen.circle(0, 1.0, .05); pen.ring(0, .4, .08, .012, .4, 5.4); for (let i = 0; i < 6; i++) pen.rect(-.07, .56 + i * .042, .14, .014, .007); }); }, (m, c) => { const up = ease(c.p, .3, 1.1) * (1 - ease(c.p, 3.2, 4.1)); m.py = 1.0; m.r = .06 + up * 2.55 + Math.sin(c.p * 9) * .24 * up + Math.sin(c.t * .9) * .025; }, { res: 1.1 }),
    float(0, -.35, .16, .9, pen => { pen.circle(0, .72, .135); pen.cut(() => { for (let i = 0; i < 6; i++) pen.at(0, .72, () => pen.poly([[.045, -.012], [.105, -.034], [.105, .034], [.045, .012]]), 1, i / 6 * 6.2832); }); }, (m, c) => { m.py = .72; m.r = c.t * .9 + c.p * 1.6; m.s = 1 + Math.sin(c.t * 2.2) * .05 + .3 * (pop(c.p, .1, .8) - ease(c.p, .1, .9)); }, { tint: "accent", res: 1.8 }),
  ],
};
