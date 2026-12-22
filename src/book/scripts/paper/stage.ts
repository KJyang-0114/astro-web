import {
  BufferGeometry, Color, CustomBlending, DataTexture, DepthTexture, DoubleSide, GreaterDepth, HalfFloatType, LessEqualCompare, LinearFilter,
  LinearMipmapLinearFilter, Matrix4, Mesh, NearestFilter, NoBlending, OneMinusSrcAlphaFactor, OrthographicCamera, PerspectiveCamera, PlaneGeometry, RepeatWrapping,
  Scene, ShaderMaterial, SrcAlphaFactor, UnsignedIntType, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget, type Object3D, type Texture,
} from "three";
import { blendFrag, depthFrag, depthVert, outFrag, paperFrag, paperVert, quadVert } from "./shaders";
import { seeded } from "./pen";
/** 每張紙自己的外觀，存在 mesh.userData.paper。 */
export interface PaperLook { color: Color; core: Color; bend: number; grain?: number; emboss?: Texture | null; embossArea?: Vector4; crease?: number; through?: number }
export interface Lamp { x: number; y: number; z: number; power: number }
export interface Mood { key: Vector3; keyColor: Color; keyRange: number; keySize: number; cone: number; sky: Color; ground: Color; ambient: Color; lamp: Color; bounce: number; exposure: number; vignette: number }
export interface Quality { keys: number; domes: number; lamps: number; tile: number; settle: number; samples: number }
export const desktop: Quality = { keys: 6, domes: 7, lamps: 3, tile: 1024, settle: 40, samples: 4 };
export const phone: Quality = { keys: 4, domes: 4, lamps: 1, tile: 768, settle: 30, samples: 4 };
const fibre = () => {
  // 紙纖維：很多條細短弧線疊成高度圖，再轉成法線；B 是雲狀的吃色不均。
  const n = 512, h = new Float32Array(n * n), cloud = new Float32Array(n * n), rnd = seeded(77), data = new Uint8Array(n * n * 4);
  for (let k = 0; k < 5200; k++) {
    let x = rnd() * n, y = rnd() * n, a = rnd() * 6.28; const turn = (rnd() - .5) * .12, len = 14 + rnd() * 46, up = rnd() < .62 ? 1 : -.8, amp = up * (.25 + rnd() * .6);
    for (let i = 0; i < len; i++) { h[((y | 0) & (n - 1)) * n + ((x | 0) & (n - 1))] += amp * Math.sin((i / len) * Math.PI); x += Math.cos(a); y += Math.sin(a); a += turn; }
  }
  for (const [cells, amp] of [[4, 1], [9, .7], [23, .5], [61, .4], [128, .35]]) {
    const g = Array.from({ length: cells * cells }, () => rnd() - .5), s = (t: number) => t * t * (3 - 2 * t);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x / n) * cells, v = (y / n) * cells, i = u | 0, j = v | 0, p = s(u - i), q = s(v - j), G = (a: number, b: number) => g[(b % cells) * cells + (a % cells)];
      cloud[y * n + x] += amp * ((G(i, j) * (1 - p) + G(i + 1, j) * p) * (1 - q) + (G(i, j + 1) * (1 - p) + G(i + 1, j + 1) * p) * q);
    }
  }
  const at = (x: number, y: number) => h[(y & (n - 1)) * n + (x & (n - 1))] * .55 + (h[(y & (n - 1)) * n + ((x + 1) & (n - 1))] + h[((y + 1) & (n - 1)) * n + (x & (n - 1))]) * .22 + cloud[(y & (n - 1)) * n + (x & (n - 1))] * .9;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4, c = at(x, y);
    data[i] = Math.max(0, Math.min(255, 128 + (c - at(x + 1, y)) * 60)); data[i + 1] = Math.max(0, Math.min(255, 128 + (c - at(x, y + 1)) * 60));
    data[i + 2] = Math.max(0, Math.min(255, 128 + cloud[y * n + x] * 110 + h[y * n + x] * 9)); data[i + 3] = 255;
  }
  const t = new DataTexture(data, n, n); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
};
const R2 = (i: number): [number, number] => [(.5 + i * .7548776662) % 1, (.5 + i * .5698402909) % 1];
const CENTER = new Vector3(0, .9, 0), REACH = 3.75, UP = new Vector3(0, 1, 0);
/** 一座攝影棚：渲染器、燈、底片。畫面靜止時會繼續曝光到雜訊消失，之後完全停下。 */
export class Stage {
  readonly renderer: WebGLRenderer; readonly camera = new PerspectiveCamera(21, 1, 1, 60);
  private film: WebGLRenderTarget; private accum: WebGLRenderTarget; private atlas: WebGLRenderTarget;
  private paper: ShaderMaterial; private depth: ShaderMaterial; private blend: ShaderMaterial; private out: ShaderMaterial;
  private quad: Mesh<PlaneGeometry, ShaderMaterial>; private quadScene = new Scene(); private flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private cams: Array<OrthographicCamera | PerspectiveCamera>;
  private tiles: number; private grid: number; private blank = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  private shift = new Vector2(); private w = 2; private h = 2; exposures = 0; floor = .17;
  mood: Mood | null = null; lamps: Lamp[] = []; lampGain = 1;
  constructor(canvas: HTMLCanvasElement, readonly quality: Quality) {
    this.renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false, depth: false });
    this.renderer.autoClear = false; this.renderer.outputColorSpace = "srgb-linear"; this.renderer.sortObjects = false;
    const q = quality; this.tiles = q.keys + q.domes + q.lamps; this.grid = Math.ceil(Math.sqrt(this.tiles)); const size = this.grid * q.tile, tex = new DepthTexture(size, size, UnsignedIntType);
    tex.compareFunction = LessEqualCompare; tex.magFilter = tex.minFilter = LinearFilter;
    this.atlas = new WebGLRenderTarget(size, size, { depthTexture: tex, minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false }); this.atlas.scissorTest = true;
    const film = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false };
    this.film = new WebGLRenderTarget(2, 2, { ...film, samples: q.samples }); this.accum = new WebGLRenderTarget(2, 2, { ...film, depthBuffer: false });
    this.blank.needsUpdate = true;
    this.cams = Array.from({ length: this.tiles }, (_, i) => (i < q.keys + q.domes ? new OrthographicCamera(-REACH, REACH, REACH, -REACH, 1, 22) : new PerspectiveCamera(128, 1, .06, 9)));
    const list = <T>(make: () => T) => Array.from({ length: this.tiles }, make);
    this.paper = new ShaderMaterial({
      vertexShader: paperVert, fragmentShader: paperFrag, side: DoubleSide, defines: { TILES: this.tiles, KEYS: q.keys, DOMES: q.domes },
      uniforms: {
        uDepth: { value: tex }, uFibre: { value: fibre() }, uEmboss: { value: this.blank }, uSM: { value: list(() => new Matrix4()) }, uTile: { value: list(() => new Vector4()) }, uDir: { value: list(() => new Vector3()) }, uCol: { value: list(() => new Vector3()) },
        uColor: { value: new Color() }, uCore: { value: new Color() }, uBounce: { value: new Color() }, uAmbient: { value: new Color() }, uKeyPos: { value: new Vector3() }, uKeyRange: { value: 1 }, uCone: { value: 0 },
        uTap: { value: 1.5 / q.tile }, uGrain: { value: .3 }, uEmb: { value: 0 }, uEmbArea: { value: new Vector4(0, 0, 1, 1) }, uCrease: { value: 0 }, uThrough: { value: 0 }, uSpin: { value: 0 }, uFast: { value: 0 }, uFloor: { value: .17 }, uBend: { value: 0 },
      },
    });
    this.depth = new ShaderMaterial({ vertexShader: depthVert, fragmentShader: depthFrag, side: DoubleSide, uniforms: { uBend: { value: 0 } } });
    this.blend = new ShaderMaterial({ vertexShader: quadVert, fragmentShader: blendFrag, depthTest: false, depthWrite: false, transparent: true, blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { uMap: { value: this.film.texture }, uMix: { value: 1 }, uPart: { value: new Vector4(1, 1, 0, 0) } } });
    this.out = new ShaderMaterial({ vertexShader: quadVert, fragmentShader: outFrag, depthTest: false, depthWrite: false, blending: NoBlending, depthFunc: GreaterDepth, uniforms: { uMap: { value: this.accum.texture }, uExposure: { value: 1 }, uVignette: { value: .3 }, uSeed: { value: 0 }, uSize: { value: new Vector2(1, 1) } } });
    this.quad = new Mesh(new PlaneGeometry(2, 2), this.blend); this.quad.frustumCulled = false; this.quadScene.add(this.quad);
  }
  /** 建立一張紙。 */
  sheet(geometry: BufferGeometry, look: PaperLook, casts = true): Mesh {
    const mesh = new Mesh(geometry, this.paper); mesh.userData.paper = look; mesh.userData.casts = casts;
    mesh.onBeforeRender = (_r, _s, _c, _g, material) => {
      const m = material as ShaderMaterial, u = m.uniforms; u.uBend.value = look.bend; m.uniformsNeedUpdate = true;
      if (m !== this.paper) return;
      u.uColor.value.copy(look.color); u.uCore.value.copy(look.core); u.uGrain.value = look.grain ?? .3; u.uCrease.value = look.crease ?? 0; u.uThrough.value = look.through ?? .2;
      u.uEmb.value = look.emboss ? 1.6 : 0; u.uEmboss.value = look.emboss ?? this.blank; if (look.embossArea) u.uEmbArea.value.copy(look.embossArea);
    };
    return mesh;
  }
  size(w: number, h: number, ratio: number) {
    const W = Math.max(2, Math.round(w * ratio)), H = Math.max(2, Math.round(h * ratio)); if (W === this.w && H === this.h) return;
    this.w = W; this.h = H; this.renderer.setPixelRatio(1); this.renderer.setSize(W, H, false); this.film.setSize(W, H); this.accum.setSize(W, H); this.out.uniforms.uSize.value.set(W, H);
    this.camera.aspect = W / H; this.camera.updateProjectionMatrix(); this.exposures = 0;
  }
  /** 移軸：把世界座標的取景範圍放進畫面上的矩形（0–1，左上為原點）。 */
  frame(points: Vector3[], box: { x: number; y: number; w: number; h: number }) {
    const { camera } = this; camera.clearViewOffset(); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
    const v = new Vector3(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    points.forEach(p => { v.copy(p).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); });
    const scale = Math.min((box.w * 2) / (x1 - x0), (box.h * 2) / (y1 - y0));
    return { scale, x: (box.x + box.w / 2) * 2 - 1 - ((x0 + x1) / 2) * scale, y: 1 - (box.y + box.h / 2) * 2 - ((y0 + y1) / 2) * scale };
  }
  lens({ scale, x, y }: { scale: number; x: number; y: number }) {
    const { camera } = this; camera.updateProjectionMatrix(); camera.projectionMatrix.premultiply(new Matrix4().set(scale, 0, 0, x, 0, scale, 0, y, 0, 0, 1, 0, 0, 0, 0, 1)); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  // 動的時候每格只重算一部分的影子（主光一半、天光兩格、小燈一格），輪流更新；靜止曝光時才全部重算。
  /** 動態時的算圖比例：1 是全解析度。靜止曝光一律用全解析度。 */
  pace = 1; private rough = 0;
  private turnOf = 0; private whole = true;
  /** 換了整組內容：下一格全部重算。 */
  renew() { this.whole = true; this.moved(); }
  private due(k: number) {
    const q = this.quality, all = k > 0 || this.whole, f = this.turnOf++; this.whole = false;
    return this.cams.map((_, i) => all || (i < q.keys ? (i + f) % 2 === 0 : i < q.keys + q.domes ? (i - q.keys + f * 2) % q.domes < 2 : (i + f) % q.lamps === 0));
  }
  private aim(k: number, due: boolean[]) {
    const m = this.mood!, q = this.quality, u = this.paper.uniforms, dir = new Vector3(), side = new Vector3(), top = new Vector3(), key = m.key.clone().sub(CENTER).normalize(), bias = this.grid;
    side.crossVectors(UP, key).normalize(); top.crossVectors(key, side);
    for (let i = 0; i < this.tiles; i++) {
      if (!due[i]) continue; const cam = this.cams[i];
      if (i < q.keys) {
        const [a, b] = R2(k * q.keys + i); dir.copy(key).addScaledVector(side, (a - .5) * 2 * m.keySize).addScaledVector(top, (b - .5) * 2 * m.keySize).normalize();
        u.uCol.value[i].set(m.keyColor.r, m.keyColor.g, m.keyColor.b).multiplyScalar(1 / q.keys);
      } else if (i < q.keys + q.domes) {
        const [a, b] = R2(k * q.domes + i - q.keys + 3), y = .1 + b * .9, r = Math.sqrt(1 - y * y), t = (a + (k % 7) * .09) * Math.PI * 2; dir.set(Math.cos(t) * r, y, Math.sin(t) * r);
        // 正前上方有一片大反光板，背後的牆只回一點染色的光。
        const front = .5 + .5 * dir.z, c = m.sky, g = m.ground; u.uCol.value[i].set(g.r + (c.r - g.r) * front, g.g + (c.g - g.g) * front, g.b + (c.b - g.b) * front).multiplyScalar(2 / q.domes);
      }
      const gx = i % bias, gy = (i / bias) | 0; u.uTile.value[i].set(gx / bias, gy / bias, 1 / bias, 1 / bias);
      if (i < q.keys + q.domes) { const steep = Math.abs(dir.y) > .96; cam.position.copy(CENTER).addScaledVector(dir, 11); cam.up.set(0, steep ? 0 : 1, steep ? 1 : 0); cam.lookAt(CENTER); u.uDir.value[i].copy(dir); }
      else {
        const lamp = this.lamps[(i + k) % Math.max(1, this.lamps.length)], [a, b] = R2(k * 3 + i);
        if (lamp) { cam.position.set(lamp.x + (a - .5) * .26, lamp.y + this.floor + (b - .5) * .22, lamp.z); cam.lookAt(cam.position.x, cam.position.y - .3, 9); u.uDir.value[i].copy(cam.position); }
        const p = lamp ? (lamp.power * this.lampGain * this.lamps.length) / q.lamps : 0; u.uCol.value[i].set(m.lamp.r, m.lamp.g, m.lamp.b).multiplyScalar(p);
      }
      cam.updateMatrixWorld(); u.uSM.value[i].multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    }
    u.uSpin.value = k * 1.7;
  }
  private shadows(scene: Scene, due: boolean[]) {
    const { renderer, atlas, quality } = this, hidden: Object3D[] = [];
    scene.traverseVisible(o => { if (o instanceof Mesh && !o.userData.casts) hidden.push(o); }); hidden.forEach(o => (o.visible = false));
    scene.overrideMaterial = this.depth;
    for (let i = 0; i < this.tiles; i++) {
      if (!due[i]) continue; const x = (i % this.grid) * quality.tile, y = ((i / this.grid) | 0) * quality.tile; atlas.viewport.set(x, y, quality.tile, quality.tile); atlas.scissor.set(x, y, quality.tile, quality.tile);
      renderer.setRenderTarget(atlas); renderer.clear(true, true, false); renderer.render(scene, this.cams[i]);
    }
    scene.overrideMaterial = null; hidden.forEach(o => (o.visible = true));
  }
  private stale = true;
  /** 幾何改變：深度圖要重畫。 */
  moved() { this.stale = true; this.exposures = 0; }
  /** 只有鏡頭改變。 */
  panned() { if (this.exposures > 1) this.stale = true; this.exposures = 0; }
  get settled() { return this.exposures >= this.quality.settle; }
  render(scene: Scene, bounce: Color) {
    const m = this.mood; if (!m) return; const { renderer, camera } = this, u = this.paper.uniforms, k = this.exposures;
    if (this.stale || k > 0) {
      u.uKeyPos.value.copy(m.key); u.uKeyRange.value = m.key.distanceTo(CENTER); u.uCone.value = m.cone; u.uAmbient.value.copy(m.ambient); u.uBounce.value.copy(bounce).multiplyScalar(m.bounce);
      const due = this.due(k); this.aim(k, due); this.shadows(scene, due); this.stale = false;
    }
    const pm = camera.projectionMatrix, sx = pm.elements[8], sy = pm.elements[9];
    if (k > 0) { const [a, b] = R2(k); this.shift.set((a - .5) * 2 / this.w, (b - .5) * 2 / this.h); pm.elements[8] -= this.shift.x; pm.elements[9] -= this.shift.y; }
    const pace = k ? 1 : this.pace; if (!k) this.rough = pace < 1 ? 1 : 0; u.uFast.value = k ? 0 : 1; this.film.viewport.set(0, 0, Math.round(this.w * pace), Math.round(this.h * pace)); this.blend.uniforms.uPart.value.set(Math.round(this.w * pace) / this.w, Math.round(this.h * pace) / this.h, .5 / this.w, .5 / this.h);
    renderer.setRenderTarget(this.film); renderer.clear(true, true, false); renderer.render(scene, camera); pm.elements[8] = sx; pm.elements[9] = sy;
    this.quad.material = this.blend; this.blend.uniforms.uMix.value = 1 / Math.max(1, k + 1 - this.rough); renderer.setRenderTarget(this.accum); renderer.render(this.quadScene, this.flat);
    this.exposures = k + 1;
  }
  develop() {
    const m = this.mood; if (!m) return; const o = this.out.uniforms; o.uExposure.value = m.exposure; o.uVignette.value = m.vignette;
    this.quad.material = this.out; this.renderer.setRenderTarget(null); this.renderer.render(this.quadScene, this.flat);
  }
  dispose() { this.film.dispose(); this.accum.dispose(); this.atlas.dispose(); this.renderer.dispose(); }
}
