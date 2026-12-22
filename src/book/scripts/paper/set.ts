import { BufferAttribute, BufferGeometry, Color, Vector3, type Mesh } from "three";
import { shades } from "./book";
import type { Mood, Stage } from "./stage";
/** 攝影棚的背景紙：地面往後捲成牆，沒有接縫。 */
export function backdrop(stage: Stage, color: Color): Mesh {
  const line: Array<[number, number]> = [[9, 0], [3, 0]]; for (let z = 2; z > -3.4; z -= .6) line.push([z, 0]);
  const R = 3.4; for (let i = 0; i <= 26; i++) { const a = (i / 26) * (Math.PI / 2 - .06); line.push([-3.4 - Math.sin(a) * R, R - Math.cos(a) * R]); } line.push([-7.6, 16]);
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  line.forEach(([z, y], i) => { const [pz, py] = line[Math.max(0, i - 1)], [nz, ny] = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(nz - pz, ny - py); for (const x of [-16, 16]) { pos.push(x, y, z); nor.push(0, -(nz - pz) / l, (ny - py) / l); } if (i) { const o = i * 2; idx.push(o - 2, o - 1, o + 1, o - 2, o + 1, o); } });
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute("edge", new BufferAttribute(new Float32Array(line.length * 2), 1)); g.setIndex(idx);
  const mesh = stage.sheet(g, { color, core: color, bend: 0, grain: 0 }, false); mesh.frustumCulled = false; return mesh;
}
/** 白天是大窗旁的柔光箱；夜裡只剩一盞檯燈和紙層裡的小燈。 */
export const mood = (dark: boolean): Mood => dark
  ? { key: new Vector3(-3.4, 6.2, 3.6), keyColor: new Color(1, .74, .46).multiplyScalar(.8), keyRange: 1, keySize: .13, cone: .76, sky: new Color(.075, .07, .075), ground: new Color(.03, .024, .022), ambient: new Color(.012, .01, .01), lamp: new Color(1, .6, .27), bounce: .1, exposure: 1.12, vignette: .55 }
  : { key: new Vector3(-6.6, 6.6, 4.2), keyColor: new Color(1, .915, .79).multiplyScalar(1.75), keyRange: 1, keySize: .15, cone: 0, sky: new Color(.5, .5, .5), ground: new Color(.2, .17, .15), ambient: new Color(.03, .028, .026), lamp: new Color(1, .66, .34), bounce: .32, exposure: 1, vignette: .34 };
export const LAMP = { light: .5, dark: 1.5 };
/** 背景紙比書頁暗一階，讓書浮出來。 */
export const wall = (stock: string) => shades(stock).stock.clone().multiplyScalar(.82);
