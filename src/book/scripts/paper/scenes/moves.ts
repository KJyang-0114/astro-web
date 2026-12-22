// 會動的零件共用的節奏與小工具。p 是這段表演的秒數，t 是平常擺動的時間。
import type { Act, Piece, Stand } from "../book";
import type { Pen } from "../pen";
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** 從 a 秒到 b 秒，平順地 0 → 1。 */
export const ease = (p: number, a: number, b: number) => { const k = clamp((p - a) / (b - a)); return k * k * (3 - 2 * k); };
/** 0 → 1，尾端多衝一點再回來。 */
export const pop = (p: number, a: number, d = .6) => { const k = clamp((p - a) / d) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };
/** 中間高、兩頭低的一跳。 */
export const hop = (p: number, a: number, b: number) => Math.sin(clamp((p - a) / (b - a)) * Math.PI);
/** 一片浮在書頁上的紙。w 是半寬，h 是從書頁起算的高度。 */
export const float = (x: number, z: number, w: number, h: number, draw: (pen: Pen) => void, act: Act, more: Partial<Stand> = {}): Piece => ({ kind: "stand", x: x || .001, z, w, h, turn: 0, loose: true, fall: z > .1 ? 1 : -1, draw, act, ...more });
/** 小圓片。 */
export const dot = (x: number, z: number, y: number, r: number, act: Act, more: Partial<Stand> = {}) => float(x, z, r * 1.1, y + r * 1.1, pen => pen.circle(0, y, r), act, more);
