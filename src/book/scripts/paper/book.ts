import { BufferAttribute, BufferGeometry, CanvasTexture, Color, Group, Matrix4, Mesh, Vector3, Vector4, type Object3D } from "three";
import { Pen, seeded } from "./pen";
import { cutSheet, type Area } from "./trace";
import type { Lamp, PaperLook, Stage } from "./stage";
export const PW = 2.3, PD = 3, TOP = .17, LEAF = .035;
export type Tint = "white" | "warm" | "pale" | "stock" | "deep" | "accent";
type Draw = (pen: Pen) => void;
/** 會動的紙：x、y、z 是位移，r 是紙面內的轉角，yaw 是繞直軸的轉角，s／sy 是縮放，px、py 是轉軸。 */
export interface Move { x: number; y: number; z: number; r: number; yaw: number; s: number; sy: number; px: number; py: number }
/** t 是一直往前走的時間，p 是這一段表演已經演了幾秒，look 是指標方向（-1 到 1）。 */
export interface Clock { t: number; p: number; look: { x: number; y: number } }
export type Act = (m: Move, c: Clock) => void;
interface Common { draw: Draw; tint?: Tint; res?: number; thick?: number; lift?: number; act?: Act; key?: string }
/** 跨書溝的 V 形摺：apex 在 z，手臂朝 s 方向張開。書合上時整片往 s 的反方向倒平。 */
export interface VFold extends Common { kind: "v"; z: number; s?: 1 | -1; beta?: number; w: number; h: number; through?: number }
/** 平貼在書頁上的紙。draw 座標：x 左右、y 往書頂。 */
export interface Flat extends Common { kind: "flat"; level: number }
/** 平行摺的平台：兩側牆＋中央摺起的頂面。 */
export interface Deck { kind: "deck"; w: number; h: number; z0: number; z1: number; wall?: Draw; top?: Draw; tint?: Tint; lift?: number }
/** 立在單邊書頁上的紙，書合上時往後躺平；cross 會多一片以中軸剪開的交叉片。 */
export interface Stand extends Common { kind: "stand"; x: number; z: number; w: number; h: number; turn?: number; cross?: boolean; fall?: 1 | -1; loose?: boolean; lie?: boolean }
export type Piece = VFold | Flat | Deck | Stand;
export interface SceneDef { stock: string; pieces: Piece[]; lamps?: Lamp[]; emboss?: Draw; accent?: string; show?: number }
interface Pose { act?: Act; frame?: Pose["place"]; mesh: Mesh; look: PaperLook; place: (m: Matrix4, alpha: number) => void; reach: number; soft: number; bend: number; speed: number }
const REST: Move = { x: 0, y: 0, z: 0, r: 0, yaw: 0, s: 1, sy: 1, px: 0, py: 0 }, KEYS = Object.keys(REST) as Array<keyof Move>;
const A: Move = { ...REST }, B: Move = { ...REST }, F = new Matrix4(), L = new Matrix4(), N = new Matrix4();
const X = new Vector3(), Y = new Vector3(), Z = new Vector3();
const basis = (m: Matrix4, x: Vector3, y: Vector3, ox: number, oy: number, oz: number) => { Z.crossVectors(x, y); m.makeBasis(x, y, Z); m.setPosition(ox, oy, oz); };
export const shades = (stock: string, accent = "#dba23f") => {
  const base = new Color(stock), hsl = { h: 0, s: 0, l: 0 }; base.getHSL(hsl);
  const pale = base.clone().lerp(new Color("#fff6ea"), .62), deep = base.clone().multiplyScalar(.5);
  return { accent: new Color(accent), stock: base, pale, deep, white: new Color("#f3efe7"), warm: new Color("#ebe2d3"), core: new Color("#fffaf0"), stockCore: base.clone().lerp(new Color("#fff3e4"), .34) };
};
type Shades = ReturnType<typeof shades>;
const boardGeometry = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
  // 紙板：六面，頂面的 local xy 對應到紙面座標，讓纖維方向正確。側面標成 edge。
  const pos: number[] = [], nor: number[] = [], edge: number[] = [], idx: number[] = [];
  const face = (p: number[][], n: number[], e: number) => { const o = pos.length / 3; p.forEach(v => { pos.push(...v); nor.push(...n); edge.push(e); }); idx.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], 0); face([[x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]], [0, 0, -1], 0);
  face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], 1); face([[x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]], [0, 1, 0], 1);
  face([[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]], [-1, 0, 0], 1); face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [1, 0, 0], 1);
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute("edge", new BufferAttribute(new Float32Array(edge), 1)); g.setIndex(idx); return g;
};
const embossMap = (draw: Draw) => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 668; const ctx = c.getContext("2d"); if (!ctx) return null;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 1024, 668); const k = 1024 / (PW * 2); ctx.setTransform(k, 0, 0, -k, 512, 334); ctx.fillStyle = ctx.strokeStyle = "#fff"; draw(new Pen(ctx));
  // 整張畫完再模糊一次；逐筆模糊會讓顯示卡卡住。
  const soft = document.createElement("canvas"); soft.width = c.width; soft.height = c.height; const s = soft.getContext("2d"); if (s) { s.filter = "blur(1.4px)"; s.drawImage(c, 0, 0); }
  const t = new CanvasTexture(s ? soft : c); t.generateMipmaps = true; t.anisotropy = 4; return t;
};
/** 一個跨頁：左右兩面書頁與中間所有會站起來的紙。 */
export class Spread {
  readonly group = new Group(); readonly tone: Shades; private poses: Pose[] = []; private paper?: PaperLook; last = -1; alpha = -1; readonly clock: Clock = { t: 0, p: 0, look: { x: 0, y: 0 } }; private rewind = 0; playing = false; private sheets = new Map<string, BufferGeometry | null>();
  constructor(readonly stage: Stage, readonly def: SceneDef, private detail: number) { this.tone = shades(def.stock, def.accent); this.clock.p = this.length; }
  /** 逐張裁紙；每裁一張就把控制權還給瀏覽器。 */
  *build() {
    let n = 0; const rnd = seeded(this.def.pieces.length * 31 + 7);
    for (const piece of this.def.pieces) { this.cut(piece, rnd, n++); yield; }
    // 壓紋底圖要用到才畫，一次建很多跨頁時才不會全擠在一起。
    if (this.def.emboss) { this.pageLook().emboss = embossMap(this.def.emboss); yield; }
    this.poses.forEach(p => this.group.add(p.mesh));
  }
  get length() { return this.def.show ?? 0; }
  /** 演一次。已經演完的話，先花半秒退回開頭。fresh 是還沒被看到，直接從頭。 */
  play(fresh = false) { if (!this.length || this.playing) return; this.playing = true; this.rewind = fresh ? 0 : .5; if (fresh) this.clock.p = 0; }
  /** 停在開頭等翻開。 */
  cue() { this.playing = false; this.rewind = 0; this.clock.p = 0; }
  finish() { this.playing = false; this.rewind = 0; this.clock.p = this.length; this.compose(); }
  /** 往前走一格；idle 是平常擺動的速度。 */
  run(dt: number, idle: number, look: Clock["look"]) {
    const c = this.clock; let busy = false; if (!this.poses.some(p => p.act)) return false;
    if (this.playing) { busy = true; if (this.rewind > 0) { this.rewind -= dt; if (this.rewind <= 0) { this.rewind = 0; c.p = 0; } } else { c.p += dt; if (c.p >= this.length) { c.p = this.length; this.playing = false; } } }
    if (idle > .002) { c.t += dt * idle; c.look.x += (look.x - c.look.x) * Math.min(1, dt * 4); c.look.y += (look.y - c.look.y) * Math.min(1, dt * 4); busy = true; }
    if (busy) this.compose(); return busy;
  }
  private compose(all = false) {
    const al = Math.max(0, this.alpha), open = Math.max(0, 1 - al / 1.2), c = this.clock;
    for (const p of this.poses) {
      if (!p.act) { if (all) { p.place(p.mesh.matrix, al); p.mesh.matrixWorldNeedsUpdate = true; } continue; }
      Object.assign(A, REST); p.act(A, c);
      if (this.rewind > 0) { const k = 1 - this.rewind / .5, e = k * k * (3 - 2 * k); Object.assign(B, REST); p.act(B, { ...c, p: 0 }); for (const key of KEYS) A[key] += (B[key] - A[key]) * e; }
      // 動作寫在零件底座的座標裡；書合上時位移跟著收回來。
      const cr = Math.cos(A.r), sr = Math.sin(A.r), cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), s = Math.max(.001, A.s), h = Math.max(.001, s * A.sy);
      L.set(cr * cy * s, -sr * h, cr * sy, A.x * open + A.px, sr * cy * s, cr * h, sr * sy, A.y * open + A.py, -sy * s, 0, cy, A.z * open, 0, 0, 0, 1); N.makeTranslation(-A.px, -A.py, 0); L.multiply(N);
      p.place(p.mesh.matrix, al);
      if (p.frame) { p.frame(F, al); N.copy(F).invert().multiply(p.mesh.matrix); p.mesh.matrix.copy(F).multiply(L).multiply(N); } else p.mesh.matrix.multiply(L);
      p.mesh.matrixWorldNeedsUpdate = true;
    }
  }
  private look(tint: Tint = "white", extra: Partial<PaperLook> = {}): PaperLook {
    const t = this.tone, color = t[tint]; return { color, core: tint === "stock" || tint === "deep" ? t.stockCore : t.core, bend: 0, ...extra };
  }
  private add(geometry: BufferGeometry | null, look: PaperLook, reach: number, soft: number, place: Pose["place"], act?: Act, frame?: Pose["place"]) {
    if (!geometry) return; const mesh = this.stage.sheet(geometry, look); mesh.matrixAutoUpdate = false; mesh.frustumCulled = false;
    this.poses.push({ act, frame, mesh, look, place, reach, soft, bend: 0, speed: 0 }); mesh.userData.pose = this.poses.length - 1;
  }
  private cut(p: Piece, rnd: () => number, order: number) {
    const res = this.detail * ("res" in p && p.res ? p.res : 1), soft = .8 + rnd() * .5 + order * .02;
    if (p.kind === "v") {
      const area: Area = { x0: -p.w, x1: p.w, y0: 0, y1: p.h }, s = p.s ?? 1, beta = ((p.beta ?? 80) * Math.PI) / 180, lift = p.lift ?? 0;
      const sides = cutSheet(p.draw, { area, res, thickness: p.thick ?? .02, attach: "base", split: true }), sb = Math.sin(beta), cb = Math.cos(beta);
      sides.forEach((g, i) => { const m = i ? 1 : -1; this.add(g, this.look(p.tint, { crease: 1, through: p.through ?? .22 }), p.h, soft, (out, al) => {
        X.set(sb * Math.cos(al), m * sb * Math.sin(al), m * s * cb); Y.set(0, cb, -s * sb * Math.sin(al)).normalize(); if (al < 1e-4) Y.set(0, 1, 0); basis(out, X, Y, 0, lift, p.z);
      }, p.act); });
    } else if (p.kind === "flat") {
      const sides = cutSheet(p.draw, { area: { x0: -PW, x1: PW, y0: -PD / 2, y1: PD / 2 }, res: res * .8, thickness: .016, attach: "none", split: true });
      sides.forEach((g, i) => { const m = i ? 1 : -1; this.add(g, this.look(p.tint), 0, 1, (out, al) => { X.set(Math.cos(al), m * Math.sin(al), 0); Y.set(0, 0, -1); const up = p.level + .009; basis(out, X, Y, -m * Math.sin(al) * up, Math.cos(al) * up, 0); }); });
    } else if (p.kind === "deck") {
      const area: Area = { x0: p.z0, x1: p.z1, y0: 0, y1: p.h }, lift = p.lift ?? 0, wall = cutSheet(p.wall ?? (pen => pen.rect(p.z0, 0, p.z1 - p.z0, p.h)), { area, res, thickness: .02, attach: "base", split: false })[0];
      for (const m of [1, -1]) this.add(m > 0 ? wall : wall?.clone() ?? null, this.look(p.tint), p.h * .5, soft, (out, al) => { X.set(0, 0, 1); Y.set(0, 1, 0); basis(out, X, Y, m * p.w * Math.cos(al), p.w * Math.sin(al) + lift, 0); });
      const tops = cutSheet(p.top ?? (pen => pen.rect(-p.w, -p.z1, p.w * 2, p.z1 - p.z0)), { area: { x0: -p.w, x1: p.w, y0: -p.z1, y1: -p.z0 }, res, thickness: .02, attach: "none", split: true });
      tops.forEach((g, i) => { const m = i ? 1 : -1; this.add(g, this.look(p.tint, { crease: 1 }), 0, 1, (out, al) => { X.set(Math.cos(al), m * Math.sin(al), 0); Y.set(0, 0, -1); basis(out, X, Y, 0, p.h + lift, 0); }); });
    } else {
      const old = p.key ? this.sheets.get(p.key) : undefined, g = old !== undefined ? old : cutSheet(p.draw, { area: { x0: -p.w, x1: p.w, y0: 0, y1: p.h }, res, thickness: p.thick ?? .018, attach: p.loose ? "none" : "base", split: false })[0], m = p.x < 0 ? -1 : 1, fall = p.fall ?? 1, turn = p.turn ?? 0, lift = p.lift ?? 0;
      if (p.key) this.sheets.set(p.key, g);
      const place = (cross: number, twist = turn): Pose["place"] => (out, al) => {
        const rise = Math.max(0, 1 - al / 1.35), up = p.lie ? 0 : (rise * rise * (3 - 2 * rise) * Math.PI) / 2, ca = Math.cos(al), sa = Math.sin(al), yaw = twist + cross * rise * 1.5708, c = Math.cos(yaw), sn = Math.sin(yaw);
        // 書頁自己的座標：ex 沿頁寬、n 是頁面法線、ez 朝讀者。
        const ex = [ca, m * sa], nx = -m * sa, ny = ca, fz = -(p.lie ? 1 : fall) * Math.cos(up), fn = Math.sin(up);
        Y.set(nx * fn, ny * fn, fz); X.set(ex[0] * c, ex[1] * c, -sn); if (cross) { X.addScaledVector(Y, -X.dot(Y)).normalize(); } else X.addScaledVector(Y, -X.dot(Y)).normalize();
        // 跨在書脊上的浮紙，闔上時往頁內挪，才不會從書邊露出來。
        const px = p.loose ? Math.max(Math.abs(p.x), Math.min(p.w, PW - p.w) * Math.min(1, al / 1.35)) : Math.abs(p.x); basis(out, X, Y, px * m * ca + nx * lift, px * sa + ny * lift, p.z);
      };
      const base = p.act ? place(0, 0) : undefined, reach = p.lie ? 0 : p.h;
      this.add(g, this.look(p.tint), reach, soft, place(0), p.act, base); if (p.cross) this.add(g?.clone() ?? null, this.look(p.tint), reach, soft, place(1), p.act, base);
    }
  }
  pageLook(): PaperLook { return this.paper ??= { color: this.tone.stock, core: this.tone.stockCore, bend: 0, emboss: null, embossArea: new Vector4(-PW, -PD / 2, PW * 2, PD), grain: .34 }; }
  /** left / right 是左右兩頁的角度（180 = 平放左邊，0 = 平放右邊）。 */
  pose(left: number, right: number) {
    const alpha = Math.PI / 2 - (left - right) / 2, open = left - right > .16; this.group.visible = open; if (!open) { this.alpha = alpha; return; }
    this.group.position.set(0, TOP, 0); this.group.rotation.z = (left + right) / 2 - Math.PI / 2;
    if (Math.abs(alpha - this.alpha) > 1e-5) { this.alpha = alpha; this.compose(true); }
  }
  /** 開合的加速度讓紙片搖晃，各片硬度不同，所以先後停下。 */
  shake(push: number) { this.poses.forEach(p => { if (p.reach > .2) p.speed += (push * (.5 + p.reach * .35)) / p.soft; }); }
  poke(mesh: Object3D, power: number, spread = .18) {
    const i = mesh.userData.pose as number | undefined; if (i === undefined) return; const hit = this.poses[i];
    this.poses.forEach(p => { const same = p === hit || p.look === hit.look || Math.abs(p.mesh.matrix.elements[14] - hit.mesh.matrix.elements[14]) < .02 && p.reach === hit.reach; p.speed += power * (same ? 1 : spread * Math.max(0, 1 - Math.abs(p.mesh.matrix.elements[14] - hit.mesh.matrix.elements[14]))) / Math.max(.6, p.reach); });
  }
  step(dt: number) {
    let busy = false;
    for (const p of this.poses) {
      if (!p.speed && !p.bend) continue; const k = 150 / p.soft, c = 7.5;
      p.speed += (-k * p.bend - c * p.speed) * dt; p.bend += p.speed * dt; p.bend = Math.max(-.16, Math.min(.16, p.bend));
      if (Math.abs(p.speed) < .0025 && Math.abs(p.bend) < .0004) p.speed = p.bend = 0; else busy = true; p.look.bend = p.bend;
    }
    return busy;
  }
  still() { this.poses.forEach(p => { p.speed = p.bend = p.look.bend = 0; }); }
  dispose() { this.poses.forEach(p => p.mesh.geometry.dispose()); this.paper?.emboss?.dispose(); }
}
/** 封面與封底的紙雕：外框、一座小小的天際線，封面多一行名字。座標 0–PW、±PD/2。 */
const jacket = (front: boolean): Draw => pen => {
  const w = PW - .2, h = PD - .2, x = .1, y = -h / 2; pen.rect(x, y, w, h, .05); pen.cut(() => pen.rect(x + .05, y + .05, w - .1, h - .1, .03)); pen.rect(x + .085, y + .085, w - .17, h - .17, .02); pen.cut(() => pen.rect(x + .1, y + .1, w - .2, h - .2, .015));
  if (front) {
    pen.text("KJyang", PW / 2, .72, .5, "300");
    [.34, .56, .46, .78, .62, .94, .5, .7, .4].forEach((t, i) => { const bx = .24 + i * .205; pen.rect(bx, y + .1, .18, t); pen.cut(() => { for (let r = 0; r < (t - .1) / .085; r++) for (let c = 0; c < 3; c++) pen.rect(bx + .025 + c * .05, y + .16 + r * .085, .028, .046); }); });
  } else { for (const [r, t] of [[.46, .035], [.36, .014]]) pen.ring(PW / 2, 0, r, t); for (let i = 0; i < 16; i++) pen.at(PW / 2, 0, () => pen.poly([[.12, -.012], [.33, -.03], [.33, .03], [.12, .012]]), 1, i / 16 * 6.2832); pen.circle(PW / 2, 0, .1); pen.cut(() => pen.circle(PW / 2, 0, .045)); }
};
let jackets: Array<BufferGeometry | null> | null = null;
/** 整本書：封面、書口、可以翻的硬頁。turn = 0 闔上（封面朝上），1 打開第一個跨頁，2 翻到第二個……n + 1 闔上（封底朝上）。 */
export class Book {
  readonly group = new Group(); private left = new Group(); private right = new Group(); private leaves: Array<{ pivot: Group }> = []; private spine: Mesh; readonly cover: PaperLook; private dressed = false; private pages: Mesh[] = [];
  readonly leaf: number; private sink: number; private stackL = new Group(); private stackR = new Group();
  constructor(readonly stage: Stage, readonly spreads: Spread[], cover: string) {
    const deep = shades(cover), rnd = seeded(9), n = spreads.length, coverLook: PaperLook = { color: deep.deep.clone().lerp(deep.stock, .45), core: deep.deep.clone().lerp(deep.stock, .5), bend: 0, grain: .5 }; this.cover = coverLook; this.leaf = Math.min(LEAF, .11 / n); this.sink = this.leaf * 1.15; const LEAF_ = this.leaf;
    const board = (x0: number, x1: number, y0: number, y1: number, zz: number, look: PaperLook) => { const m = stage.sheet(boardGeometry(x0, x1, -zz, zz, y0, y1), look); m.rotation.x = -Math.PI / 2; return m; };
    const H = TOP; // 書頁頂面高度
    for (const [side, stack] of [[-1, this.stackL], [1, this.stackR]] as const) {
      const span = (a: number, b: number): [number, number] => (side > 0 ? [a, b] : [-b, -a]);
      const c = board(...span(.012, PW + .085), -H, -H + .05, PD / 2 + .085, coverLook); stack.add(c);
      const t = (H - .05 - LEAF) / 5; for (let i = 0; i < 5; i++) { const y = -H + .05 + i * t; stack.add(board(...span(.006, PW - .012 - rnd() * .016), y + .0016, y + t - .0016, PD / 2 - .01 - rnd() * .01, { color: deep.warm, core: deep.warm.clone().multiplyScalar(.93), bend: 0 })); }
    }
    const page = (side: 1 | -1, y0: number, y1: number, look: PaperLook) => { const m = board(side > 0 ? 0 : -PW, side > 0 ? PW : 0, y0, y1, PD / 2, look); this.pages.push(m); m.userData.page = side; return m; };
    this.left.add(this.stackL, page(-1, -LEAF, 0, spreads[0].pageLook())); this.right.add(this.stackR, page(1, -LEAF, 0, spreads[n - 1].pageLook()));
    this.left.position.y = this.right.position.y = H; this.group.add(this.left, this.right);
    for (let j = 1; j < n; j++) {
      // 翻頁：pivot 內以「躺在右邊」為準，正面是跨頁 j 的右頁，背面是跨頁 j+1 的左頁。
      const pivot = new Group(); pivot.position.y = H; const front = page(1, 0, LEAF_ / 2, spreads[j - 1].pageLook()), back = page(-1, 0, LEAF_ / 2, spreads[j].pageLook());
      const flip = new Group(); flip.rotation.z = Math.PI; flip.add(back); pivot.add(front, flip); this.leaves.push({ pivot }); this.group.add(pivot);
    }
    const strip = new BufferGeometry(); strip.setAttribute("position", new BufferAttribute(new Float32Array(12), 3)); strip.setAttribute("normal", new BufferAttribute(new Float32Array(12), 3)); strip.setAttribute("edge", new BufferAttribute(new Float32Array(4), 1)); strip.setIndex([0, 1, 2, 0, 2, 3]);
    this.spine = stage.sheet(strip, coverLook); this.spine.frustumCulled = false; this.group.add(this.spine);
    spreads.forEach(s => this.group.add(s.group));
  }
  /** 封面和封底第一次快被看到時才裁。 */
  dress() {
    if (this.dressed) return; this.dressed = true; jackets ??= [true, false].map(front => cutSheet(jacket(front), { area: { x0: 0, x1: PW, y0: -PD / 2, y1: PD / 2 }, res: 260, thickness: .02, attach: "none", split: false })[0]);
    const white = shades("#ffffff"); jackets.forEach((g, i) => { if (!g) return; const m = this.stage.sheet(g, { color: white.white, core: white.core, bend: 0 }); m.matrixAutoUpdate = false; m.frustumCulled = false; m.userData.shared = true; basis(m.matrix, X.set(-1, 0, 0), Y.set(0, 0, -1), i ? 0 : 0, -TOP - .011, 0); if (i) m.matrix.setPosition(PW, -TOP - .011, 0); (i ? this.right : this.left).add(m); });
  }
  dispose() { this.spreads.forEach(s => this.group.remove(s.group)); this.group.traverse(o => { if (o instanceof Mesh && !o.userData.shared) o.geometry.dispose(); }); this.group.removeFromParent(); }
  pose(turn: number) {
    if (turn < .8 || turn > this.spreads.length + .2) this.dress();
    const n = this.spreads.length, rest = .012, ang = (j: number) => { const t = Math.max(0, Math.min(1, turn - j)); return rest + t * (Math.PI - rest * 2); };
    const a = [ang(0), ...this.leaves.map((_, i) => ang(i + 1)), ang(n)], turned = Math.max(0, Math.min(n - 1, turn - 1));
    this.left.rotation.z = a[0] - Math.PI; this.right.rotation.z = a[n];
    // 闔上的書只剩半邊寬，往中間挪。
    const shut = (k: number) => k * k * (3 - 2 * k); this.group.position.x = PW / 2 * (shut(Math.max(0, turn - n)) - shut(Math.max(0, 1 - turn)));
    const sink = this.sink; this.left.position.y = TOP - turned * sink; this.right.position.y = TOP - (n - 1 - turned) * sink;
    // 書頁厚度在左右兩疊之間轉移，兩邊的頂面永遠一樣高。
    this.stackL.scale.y = (TOP - turned * sink) / TOP; this.stackR.scale.y = (TOP - (n - 1 - turned) * sink) / TOP;
    this.leaves.forEach(({ pivot }, i) => { const j = i + 1; pivot.rotation.z = a[j]; pivot.position.y = TOP - this.leaf / 2 - Math.max(0, j - 1 - turned) * sink - Math.max(0, turned - j) * sink; });
    this.spreads.forEach((s, i) => s.pose(a[i], a[i + 1]));
    const w = PD / 2 + .085, p = this.spine.geometry.getAttribute("position") as BufferAttribute;
    // 書背：連接左右封面底邊。
    const bx = -Math.sin(a[0]) * TOP, by = TOP + Math.cos(a[0]) * TOP, cx = Math.sin(a[n]) * TOP, cy = TOP - Math.cos(a[n]) * TOP;
    p.setXYZ(0, cx, cy + .003, -w); p.setXYZ(1, bx, by + .003, -w); p.setXYZ(2, bx, by + .003, w); p.setXYZ(3, cx, cy + .003, w); p.needsUpdate = true;
    const nn = this.spine.geometry.getAttribute("normal") as BufferAttribute; for (let i = 0; i < 4; i++) nn.setXYZ(i, turn > n ? 1 : -1, 0, 0); nn.needsUpdate = true;
  }
  get targets(): Object3D[] { return this.spreads.filter(s => s.group.visible).map(s => s.group); }
}
