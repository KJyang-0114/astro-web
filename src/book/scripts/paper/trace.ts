import { BufferAttribute, BufferGeometry, ShapeUtils, Vector2 } from "three";
import { Pen } from "./pen";
export interface Area { x0: number; x1: number; y0: number; y1: number }
export interface TraceOptions { area: Area; res: number; thickness: number; attach: "base" | "none"; split: boolean }
type Loop = Vector2[];
const area2 = (loop: Loop) => { let a = 0; for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) a += loop[j].x * loop[i].y - loop[i].x * loop[j].y; return a / 2; };
const inside = (p: Vector2, loop: Loop) => {
  let hit = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const a = loop[i], b = loop[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
};
// Ramer–Douglas–Peucker：把鋸齒狀的取樣點收成乾淨的刀線。
function simplify(loop: Loop, eps: number): Loop {
  const n = loop.length; if (n < 8) return loop;
  let far = 0, best = 0; for (let i = 1; i < n; i++) { const d = loop[i].distanceToSquared(loop[0]); if (d > best) { best = d; far = i; } }
  const keep = new Uint8Array(n + 1); keep[0] = keep[far] = keep[n] = 1;
  const stack: Array<[number, number]> = [[0, far], [far, n]];
  while (stack.length) {
    const [s, e] = stack.pop()!, a = loop[s], b = loop[e % n], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1e-9;
    let m = -1, md = eps;
    for (let i = s + 1; i < e; i++) { const d = Math.abs((loop[i].x - a.x) * dy - (loop[i].y - a.y) * dx) / len; if (d > md) { md = d; m = i; } }
    if (m > 0) { keep[m] = 1; stack.push([s, m], [m, e]); }
  }
  return loop.filter((_, i) => keep[i]);
}
/** 去掉沒有連到底邊的紙片：真的紙雕裡它們會掉下來。 */
function dropIslands(alpha: Uint8ClampedArray, w: number, h: number, baseRows: number) {
  const seen = new Uint8Array(w * h), queue = new Int32Array(w * h); let head = 0, tail = 0;
  for (let y = h - baseRows; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (alpha[i] > 127 && !seen[i]) { seen[i] = 1; queue[tail++] = i; } }
  while (head < tail) {
    const i = queue[head++], x = i % w;
    for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && !seen[j] && alpha[j] > 127) { seen[j] = 1; queue[tail++] = j; }
  }
  for (let i = 0; i < w * h; i++) if (!seen[i] && alpha[i] > 127) alpha[i] = 0;
  // 被移除紙片的抗鋸齒邊緣也要清掉。
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (alpha[i] && alpha[i] <= 127 && !(seen[i - 1] || seen[i + 1] || seen[i - w] || seen[i + w] || seen[i - w - 1] || seen[i - w + 1] || seen[i + w - 1] || seen[i + w + 1])) alpha[i] = 0; }
}
function march(alpha: Uint8ClampedArray, w: number, h: number, c0: number, c1: number, map: (x: number, y: number) => Vector2): Loop[] {
  const W = c1 - c0 + 2, at = (x: number, y: number) => (x < c0 || x >= c1 || y < 0 || y >= h ? 0 : alpha[y * w + x]);
  // 每條邊用一個 id；next 把有向線段串成迴圈。
  const next = new Map<number, number>(), point = new Map<number, Vector2>();
  const lerp = (a: number, b: number) => Math.min(.98, Math.max(.02, (127.5 - a) / (b - a)));
  for (let y = -1; y < h; y++) for (let x = c0 - 1; x < c1; x++) {
    const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1), k = +(a > 127) | (+(b > 127) << 1) | (+(c > 127) << 2) | (+(d > 127) << 3);
    if (k === 0 || k === 15) continue;
    const base = ((y + 1) * (W + 1) + (x - c0 + 1)) * 2, T = base, L = base + 1, B = base + (W + 1) * 2, R = base + 3;
    const edge = (id: number) => { if (!point.has(id)) point.set(id, id === T ? map(x + lerp(a, b), y) : id === B ? map(x + lerp(d, c), y + 1) : id === L ? map(x, y + lerp(a, d)) : map(x + 1, y + lerp(b, c))); };
    const seg = (s: number, e: number) => { edge(s); edge(e); next.set(s, e); };
    switch (k) {
      case 1: seg(T, L); break; case 2: seg(R, T); break; case 3: seg(R, L); break; case 4: seg(B, R); break;
      case 5: seg(T, R); seg(B, L); break; case 6: seg(B, T); break; case 7: seg(B, L); break; case 8: seg(L, B); break;
      case 9: seg(T, B); break; case 10: seg(L, T); seg(R, B); break; case 11: seg(R, B); break; case 12: seg(L, R); break;
      case 13: seg(T, R); break; case 14: seg(L, T); break;
    }
  }
  const loops: Loop[] = [];
  while (next.size) {
    const start = next.keys().next().value as number; let at_ = start; const loop: Loop = [];
    while (next.has(at_)) { const n = next.get(at_)!; next.delete(at_); loop.push(point.get(at_)!); at_ = n; }
    if (loop.length > 3) loops.push(loop);
  }
  return loops;
}
function sheet(loops: Loop[], thickness: number, minArea: number): BufferGeometry | null {
  let solids = loops.filter(l => Math.abs(area2(l)) > minArea).map(l => ({ l, a: area2(l) }));
  if (!solids.length) return null;
  // 最大的迴圈一定是外框，用它決定方向。
  const big = solids.reduce((p, c) => (Math.abs(c.a) > Math.abs(p.a) ? c : p)), sign = Math.sign(big.a);
  if (sign < 0) solids = solids.map(({ l, a }) => ({ l: l.slice().reverse(), a: -a }));
  const outers = solids.filter(s => s.a > 0).sort((p, q) => p.a - q.a).map(s => ({ ...s, holes: [] as Loop[] }));
  solids.filter(s => s.a < 0).forEach(s => outers.find(o => o.a > -s.a && inside(s.l[0], o.l))?.holes.push(s.l));
  const pos: number[] = [], nor: number[] = [], edge: number[] = [], index: number[] = [], t = thickness / 2;
  for (const { l, holes } of outers) {
    const faces = ShapeUtils.triangulateShape(l, holes), all = [l, ...holes].flat();
    for (const side of [1, -1]) {
      const o = pos.length / 3; all.forEach(p => { pos.push(p.x, p.y, side * t); nor.push(0, 0, side); edge.push(0); });
      faces.forEach(([a, b, c]) => (side > 0 ? index.push(o + a, o + b, o + c) : index.push(o + a, o + c, o + b)));
    }
    for (const ring of [l, ...holes]) for (let i = 0; i < ring.length; i++) {
      const p = ring[i], q = ring[(i + 1) % ring.length], len = p.distanceTo(q) || 1, nx = (q.y - p.y) / len, ny = -(q.x - p.x) / len, o = pos.length / 3;
      pos.push(p.x, p.y, t, q.x, q.y, t, q.x, q.y, -t, p.x, p.y, -t);
      for (let k = 0; k < 4; k++) { nor.push(nx, ny, 0); edge.push(1); }
      index.push(o, o + 2, o + 1, o, o + 3, o + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute("edge", new BufferAttribute(new Float32Array(edge), 1)); g.setIndex(index); g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}
let scratch: HTMLCanvasElement | null = null;
/** 畫 → 描邊 → 有厚度的紙片。split 時在 x = 0（書溝）分成左右兩片。 */
export function cutSheet(draw: (pen: Pen) => void, { area, res, thickness, attach, split }: TraceOptions): Array<BufferGeometry | null> {
  const w = Math.ceil((area.x1 - area.x0) * res), h = Math.ceil((area.y1 - area.y0) * res);
  scratch ??= document.createElement("canvas"); scratch.width = w; scratch.height = h;
  const ctx = scratch.getContext("2d", { willReadFrequently: true }); if (!ctx) return [null];
  ctx.setTransform(res, 0, 0, -res, -area.x0 * res, area.y1 * res); ctx.fillStyle = ctx.strokeStyle = "#000";
  draw(new Pen(ctx));
  const data = ctx.getImageData(0, 0, w, h).data, alpha = new Uint8ClampedArray(w * h);
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
  if (attach === "base") dropIslands(alpha, w, h, Math.max(2, Math.round(.03 * res)));
  const map = (x: number, y: number) => new Vector2(area.x0 + (x + .5) / res, area.y1 - (y + .5) / res);
  const mid = Math.round(-area.x0 * res), parts: Array<[number, number]> = split ? [[0, mid], [mid, w]] : [[0, w]];
  return parts.map(([a, b]) => sheet(march(alpha, w, h, a, b, map).map(l => simplify(l, .3 / res)), thickness, 6 / (res * res)));
}
