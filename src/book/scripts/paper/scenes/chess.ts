import { stockFor } from "../../../data/stocks";
import type { Piece, SceneDef } from "../book";
import type { Pen, Pt } from "../pen";
import { ease, hop, pop } from "./moves";
import { tower } from "./kit";
type Kind = "king" | "queen" | "bishop" | "rook" | "pawn" | "knight";
const profile: Record<Exclude<Kind, "knight">, Pt[]> = {
  pawn: [[.3, 0], [.3, .07], [.25, .1], [.22, .16], [.12, .3], [.09, .48], [.17, .52], [.17, .56], [.1, .59]],
  rook: [[.27, 0], [.27, .07], [.23, .1], [.2, .16], [.13, .3], [.125, .62], [.19, .67], [.2, .72], [.21, .95]],
  bishop: [[.23, 0], [.23, .06], [.19, .09], [.165, .14], [.09, .28], [.065, .56], [.13, .6], [.13, .63], [.075, .66]],
  queen: [[.21, 0], [.21, .05], [.175, .08], [.15, .13], [.085, .26], [.055, .6], [.12, .64], [.12, .67], [.07, .7], [.125, .9]],
  king: [[.2, 0], [.2, .05], [.17, .08], [.145, .13], [.085, .25], [.055, .57], [.115, .61], [.115, .64], [.065, .67], [.11, .84]],
};
const lathe = (pen: Pen, pts: Pt[], h: number) => pen.path(c => { c.moveTo(0, 0); pts.forEach(([x, y]) => c.lineTo(x * h, y * h)); pts.slice().reverse().forEach(([x, y]) => c.lineTo(-x * h, y * h)); c.closePath(); });
export function knight(pen: Pen, h: number, detail = true) {
  pen.at(0, 0, () => {
    pen.rect(-.31, 0, .62, .055); pen.rect(-.275, .05, .55, .03); pen.rect(-.245, .075, .49, .035);
    pen.path(c => {
      c.moveTo(-.225, .1); c.bezierCurveTo(-.2, .2, -.25, .29, -.2, .4); c.bezierCurveTo(-.175, .46, -.13, .5, -.115, .555);
      c.bezierCurveTo(-.17, .56, -.23, .52, -.29, .47); c.bezierCurveTo(-.33, .44, -.375, .445, -.395, .485); c.bezierCurveTo(-.42, .53, -.425, .57, -.395, .61);
      c.bezierCurveTo(-.34, .69, -.29, .73, -.255, .8); c.bezierCurveTo(-.235, .845, -.2, .875, -.165, .89); c.lineTo(-.135, 1); c.bezierCurveTo(-.105, .965, -.08, .93, -.07, .895);
      c.bezierCurveTo(.06, .885, .17, .8, .225, .67); c.bezierCurveTo(.29, .5, .265, .3, .22, .1); c.closePath();
    });
    if (detail) pen.cut(() => {
      pen.path(c => { c.moveTo(-.215, .755); c.quadraticCurveTo(-.185, .79, -.145, .765); c.quadraticCurveTo(-.18, .742, -.215, .755); });
      pen.path(c => { c.moveTo(-.385, .555); c.quadraticCurveTo(-.372, .585, -.35, .575); c.quadraticCurveTo(-.36, .55, -.385, .555); });
      pen.path(c => { c.moveTo(-.4, .505); c.quadraticCurveTo(-.34, .515, -.29, .54); }, .008);
      pen.path(c => { c.moveTo(-.225, .575); c.bezierCurveTo(-.17, .6, -.1, .64, -.105, .72); }, .01);
      // 鬃毛：一束束順著頸線的刀口
      for (let i = 0; i < 15; i++) { const t = i / 14, a = 1.42 - t * 2.05, cx = -.03, cy = .52, r = .345 + .02 * Math.sin(t * 9), x = cx + Math.cos(a) * r * .8, y = cy + Math.sin(a) * r; pen.path(c => { c.moveTo(x - .012, y - .01); c.quadraticCurveTo(x - .06, y - .05, x - .105 - t * .02, y - .13 - t * .05); }, .0125); }
      pen.path(c => { c.moveTo(-.165, .16); c.bezierCurveTo(-.13, .28, -.13, .38, -.075, .5); }, .009); pen.path(c => { c.moveTo(-.125, .15); c.bezierCurveTo(-.09, .27, -.085, .36, -.03, .47); }, .009);
      for (let i = 0; i < 17; i++) pen.rect(-.225 + i * .0275, .083, .012, .017);
    });
  }, h);
}
function man(pen: Pen, kind: Kind, h: number) {
  if (kind === "knight") return knight(pen, h, h > .5);
  lathe(pen, profile[kind], h); const u = h;
  if (kind === "pawn") pen.circle(0, u * .74, u * .15);
  if (kind === "rook") pen.cut(() => { for (const x of [-.115, .035]) pen.rect(x * u, u * .87, .08 * u, u * .1); });
  if (kind === "bishop") { pen.path(c => { c.moveTo(0, u * .64); c.bezierCurveTo(u * .15, u * .7, u * .12, u * .84, 0, u * .95); c.bezierCurveTo(-u * .12, u * .84, -u * .15, u * .7, 0, u * .64); }); pen.circle(0, u * .97, u * .028); pen.cut(() => pen.line([[u * .015, u * .78], [u * .12, u * .9]], u * .022)); }
  if (kind === "queen") { for (const x of [-.12, -.06, 0, .06, .12]) { pen.poly([[(x - .032) * u, u * .88], [x * 1.2 * u, u * .975], [(x + .032) * u, u * .88]]); pen.circle(x * 1.2 * u, u * .98, u * .016); } }
  if (kind === "king") { pen.path(c => { c.moveTo(-u * .11, u * .83); c.quadraticCurveTo(0, u * .92, u * .11, u * .83); }); pen.rect(-u * .013, u * .84, u * .026, u * .16); pen.rect(-u * .045, u * .925, u * .09, u * .024); }
  if (h > .4) pen.cut(() => { pen.rect(-.004, u * .16, .008, u * (kind === "pawn" ? .3 : .4)); });
}
const S = .29, sq = (file: number, rank: number): [number, number] => [(file - 3.5) * S, 1.28 - rank * S];
type Step = { at: number; to: [number, number]; leap?: boolean };
/** 棋子：steps 是它在表演裡走的每一步，gone 是被吃掉的時間，fall 是國王倒下的時間。 */
const put = (kind: Kind, file: number, rank: number, white: boolean, { steps = [], gone = 0, fall = 0 }: { steps?: Step[]; gone?: number; fall?: number } = {}): Piece => {
  const [x, z] = sq(file, rank), h = { king: .72, queen: .66, bishop: .56, knight: .5, rook: .44, pawn: .36 }[kind];
  return { kind: "stand", x: x || .001, z, w: h * .46, h: h * 1.02, turn: kind === "knight" ? .2 : .4, cross: kind !== "knight", tint: kind === "queen" && white ? "accent" : white ? "white" : "deep", key: kind, lift: .018, res: 1.5, draw: pen => man(pen, kind, h), ...(steps.length || gone || fall ? { act: (m, c) => {
    let px = x, pz = z; for (const { at, to, leap } of steps) { const [nx, nz] = sq(...to), k = ease(c.p, at, at + .8); m.x += (nx - px) * k; m.z += (nz - pz) * k; m.y += hop(c.p, at, at + .8) * (leap ? .75 : .16); px = nx; pz = nz; }
    if (gone) { const k = ease(c.p, gone, gone + .35); m.r = k * 1.2; m.s = 1 - k; } if (fall) m.r = -1.42 * pop(c.p, fall, .8);
  } } : {}) };
};
export const chess: SceneDef = {
  accent: "#e0a63e", show: 5.4, stock: stockFor("chess"), lamps: [{ x: -.7, y: .5, z: -1.12, power: .5 }, { x: .8, y: .4, z: -.86, power: .3 }],
  emboss: pen => { for (let i = 0; i < 4; i++) pen.path(c => c.roundRect(-1.36 - i * .1, -1.44 - i * .02, 2.72 + i * .2, 2.62 + i * .04, .02), .012); },
  pieces: [
    { kind: "v", z: -1.3, s: -1, beta: 82, w: 2.15, h: 1.75, tint: "stock", draw: pen => {
      tower(pen, 0, 4.2, .82, { cols: 26, rows: 3, style: "arch", foot: .3 }); for (let i = 0; i < 21; i++) pen.rect(-2.1 + i * .2, .8, .11, .09);
      pen.mirror(m => { tower(pen, 1.78, .5, m > 0 ? 1.3 : 1.42, { cols: 4, rows: 7, style: "arch", foot: .3, roof: "crown" }); tower(pen, 1.1, .34, m > 0 ? 1.52 : 1.12, { cols: 3, rows: 8, style: "slot", foot: .3, roof: m > 0 ? "spire" : "gable" }); });
    } },
    { kind: "v", z: -1.02, s: -1, beta: 80, w: 1.35, h: 2.3, draw: pen => { pen.rect(-1.05, 0, 2.1, .1); pen.cut(() => { for (let i = 0; i < 30; i++) pen.rect(-1 + i * .068, .03, .035, .045); }); pen.at(.06, .09, () => knight(pen, 2.14)); } },
    { kind: "flat", level: 0, draw: pen => { const o = -S * 4; pen.rect(o - .07, -1.425 - .07, S * 8 + .14, S * 8 + .14, .01); pen.cut(() => { for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) if ((f + r) % 2 === 0) pen.rect(o + f * S + .008, -1.425 + r * S + .008, S - .016, S - .016); }); } },
    // Morphy 的歌劇院對局：皇后犧牲到 b8，騎士吃掉它，城堡直下 d8 將死。
    put("queen", 1, 2, true, { steps: [{ at: .7, to: [1, 7] }], gone: 2.5 }), put("knight", 3, 6, false, { steps: [{ at: 2.0, to: [1, 7], leap: true }] }), put("rook", 3, 0, true, { steps: [{ at: 3.3, to: [3, 7] }] }), put("king", 4, 7, false, { fall: 4.4 }),
    put("pawn", 0, 1, true), put("pawn", 1, 1, true), put("pawn", 2, 1, true), put("pawn", 5, 1, true), put("pawn", 6, 1, true), put("pawn", 7, 1, true), put("pawn", 4, 3, true), put("king", 2, 0, true), put("bishop", 6, 4, true), put("pawn", 0, 6, false), put("pawn", 4, 4, false), put("pawn", 5, 6, false), put("pawn", 6, 6, false), put("pawn", 7, 6, false), put("bishop", 5, 7, false), put("rook", 7, 7, false), put("queen", 4, 5, false),
  ],
};
