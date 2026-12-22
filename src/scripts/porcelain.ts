import type * as Three from "three";
import { brush, paintVessel, type Band, type Motif } from "./porcelain-paint";
type T = typeof import("three");
type Kind = "jar" | "meiping" | "gourd" | "square" | "ginger" | "moon" | "bottle" | "brushpot" | "beaker" | "bowl" | "censer";
type Mode = "spin" | "paint" | "shape";

// 每種器形：控制點 [半徑, 高度]，由足到口。
const PROFILES: Record<Kind, [number, number][]> = {
  jar: [[0.4, 0], [0.42, 0.06], [0.47, 0.3], [0.62, 0.75], [0.8, 1.2], [0.82, 1.5], [0.66, 1.76], [0.42, 1.88], [0.37, 2.0], [0.43, 2.14]],
  meiping: [[0.32, 0], [0.32, 0.1], [0.36, 0.6], [0.55, 1.2], [0.66, 1.6], [0.52, 1.88], [0.2, 2.0], [0.18, 2.08], [0.24, 2.16]],
  gourd: [[0.32, 0], [0.42, 0.08], [0.68, 0.5], [0.6, 0.92], [0.27, 1.2], [0.4, 1.46], [0.38, 1.72], [0.17, 1.95], [0.17, 2.12]],
  square: [[0.5, 0], [0.54, 0.05], [0.56, 0.5], [0.56, 1.4], [0.53, 1.52], [0.36, 1.6], [0.34, 1.78], [0.4, 1.86]],
  ginger: [[0.4, 0], [0.46, 0.08], [0.68, 0.6], [0.74, 1.0], [0.6, 1.34], [0.4, 1.46], [0.44, 1.52], [0.42, 1.68], [0.16, 1.8], [0.08, 1.9]],
  moon: [[0.3, 0], [0.36, 0.06], [0.72, 0.5], [0.82, 0.9], [0.7, 1.32], [0.36, 1.6], [0.32, 1.72], [0.36, 1.78]],
  bottle: [[0.38, 0], [0.42, 0.06], [0.64, 0.42], [0.6, 0.78], [0.3, 1.12], [0.17, 1.5], [0.16, 1.98], [0.23, 2.16]],
  brushpot: [[0.54, 0], [0.55, 0.04], [0.52, 0.5], [0.5, 0.8], [0.53, 1.3], [0.55, 1.36]],
  beaker: [[0.42, 0], [0.42, 0.1], [0.3, 0.5], [0.4, 0.8], [0.42, 1.0], [0.3, 1.2], [0.4, 1.7], [0.64, 2.08]],
  bowl: [[0.34, 0], [0.34, 0.1], [0.62, 0.24], [0.88, 0.56], [0.96, 0.84], [1.02, 0.92]],
  censer: [[0.5, 0], [0.62, 0.1], [0.78, 0.42], [0.74, 0.74], [0.58, 0.92], [0.6, 1.04], [0.68, 1.1]],
};
export const FORMS: Record<string, [Kind, Motif]> = {
  home: ["jar", "peony"], about: ["moon", "peony"], now: ["bottle", "peony"], ai: ["brushpot", "peony"], contact: ["bowl", "peony"], missing: ["ginger", "peony"],
  discord: ["meiping", "discord"], sift: ["gourd", "sift"], rl: ["square", "rl"], website: ["bottle", "website"], "synk-atelier": ["moon", "synk-atelier"],
  weilspa: ["ginger", "weilspa"], clipboard: ["brushpot", "clipboard"], "element-remover": ["beaker", "element-remover"], character: ["censer", "character"], nyx: ["jar", "nyx"],
};
const RINGS = 88, SEGS = 88, dark = matchMedia("(prefers-color-scheme: dark)"), reduced = matchMedia("(prefers-reduced-motion: reduce)");

class Vessel {
  group: Three.Group; mesh: Three.Mesh; canvas = document.createElement("canvas"); texture: Three.CanvasTexture;
  base = new Float32Array(RINGS + 1); ys = new Float32Array(RINGS + 1); vs = new Float32Array(RINGS + 1); off = new Float32Array(RINGS + 1); goal = new Float32Array(RINGS + 1); vel = new Float32Array(RINGS + 1);
  geo: Three.BufferGeometry; inner: Three.BufferGeometry; lip: Three.Mesh; length = 0; height = 0; bands: Band[] = []; motif: Motif; disposables: { dispose(): void }[] = [];
  constructor(THREE: T, form: string, size: number) {
    const [kind, motif] = FORMS[form] ?? FORMS.home;
    this.motif = motif;
    const pts = PROFILES[kind].map(([r, y]) => new THREE.Vector2(r, y));
    const curve = new THREE.SplineCurve(pts).getSpacedPoints(RINGS);
    curve.forEach((p, i) => { this.base[i] = Math.max(0.05, p.x); this.ys[i] = p.y; });
    for (let i = 1; i <= RINGS; i++) this.vs[i] = this.vs[i - 1] + Math.hypot(this.base[i] - this.base[i - 1], this.ys[i] - this.ys[i - 1]);
    this.length = this.vs[RINGS]; this.height = this.ys[RINGS];
    for (let i = 0; i <= RINGS; i++) this.vs[i] /= this.length;
    this.canvas.width = size; this.canvas.height = size / 2;
    const r = (a: number, b: number) => { let s = 0, n = 0; for (let i = 0; i <= RINGS; i++) if (this.vs[i] >= a && this.vs[i] <= b) { s += this.base[i]; n++; } return s / Math.max(1, n); };
    const tall = this.length > 2.1;
    const plan: [Band["kind"], number, number][] = tall
      ? [["petal", 0.025, 0.15], ["waves", 0.16, 0.225], ["scroll", 0.235, 0.66], ["cloud", 0.67, 0.78], ["fret", 0.79, 0.835], ["leaf", 0.845, 0.955], ["fret", 0.965, 0.995]]
      : [["petal", 0.03, 0.17], ["scroll", 0.19, 0.8], ["cloud", 0.81, 0.92], ["fret", 0.93, 0.99]];
    this.bands = plan.map(([k, a, b]) => ({ kind: k, from: a, to: b, r: r(a, b) }));
    this.texture = new THREE.CanvasTexture(this.canvas); this.texture.colorSpace = THREE.SRGBColorSpace; this.texture.wrapS = THREE.RepeatWrapping; this.texture.anisotropy = 8;
    this.repaint();
    const mat = new THREE.MeshPhysicalMaterial({ map: this.texture, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.2 });
    const plain = new THREE.MeshPhysicalMaterial({ color: 0xe6edf3, roughness: 0.3, clearcoat: 0.8, side: THREE.BackSide });
    const grid = () => {
      const g = new THREE.BufferGeometry(), n = (RINGS + 1) * (SEGS + 1), idx: number[] = [];
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
      for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEGS; j++) { const a = i * (SEGS + 1) + j, b = a + SEGS + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      g.setIndex(idx); return g;
    };
    this.geo = grid(); this.inner = grid(); this.mesh = new THREE.Mesh(this.geo, mat);
    const lipGeo = new THREE.TorusGeometry(1, 0.016, 10, 96); this.lip = new THREE.Mesh(lipGeo, new THREE.MeshPhysicalMaterial({ color: 0x24409c, roughness: 0.25, clearcoat: 1 })); this.lip.rotation.x = Math.PI / 2;
    this.group = new THREE.Group(); this.group.add(this.mesh, new THREE.Mesh(this.inner, plain), this.lip);
    this.disposables.push(this.geo, this.inner, mat, plain, this.texture, lipGeo);
    this.rebuild();
    this.geo.computeBoundingSphere();
  }
  repaint() { paintVessel(this.canvas, this.bands, this.length, this.motif); this.texture.needsUpdate = true; }
  radius(i: number) { return Math.max(0.07, this.base[i] + this.off[i]); }
  rebuild() {
    const write = (g: Three.BufferGeometry, inset: number) => {
      const p = g.attributes.position.array as Float32Array, n = g.attributes.normal.array as Float32Array, uv = g.attributes.uv.array as Float32Array;
      let k = 0;
      for (let i = 0; i <= RINGS; i++) {
        const a = Math.max(0, i - 1), b = Math.min(RINGS, i + 1), dr = this.radius(b) - this.radius(a), dy = this.ys[b] - this.ys[a], l = Math.hypot(dr, dy) || 1, r = this.radius(i) - inset;
        for (let j = 0; j <= SEGS; j++, k++) { const t = (j / SEGS) * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); p[k * 3] = r * s; p[k * 3 + 1] = this.ys[i] - this.height / 2; p[k * 3 + 2] = r * c; n[k * 3] = (s * dy) / l; n[k * 3 + 1] = -dr / l; n[k * 3 + 2] = (c * dy) / l; uv[k * 2] = j / SEGS; uv[k * 2 + 1] = this.vs[i]; }
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.uv.needsUpdate = true;
    };
    write(this.geo, 0); write(this.inner, 0.022);
    const r = this.radius(RINGS) - 0.011; this.lip.scale.set(r, r, 1); this.lip.position.y = this.height / 2;
  }
  /** 拉坯的手感：形狀用彈簧追目標，放手時會抖一下。 */
  settle() {
    let moving = false;
    for (let i = 0; i <= RINGS; i++) { this.vel[i] = (this.vel[i] + (this.goal[i] - this.off[i]) * 0.16) * 0.8; this.off[i] += this.vel[i]; if (Math.abs(this.vel[i]) > 1e-4) moving = true; }
    if (moving) this.rebuild();
    return moving;
  }
  push(v: number, d: number) { for (let i = 0; i <= RINGS; i++) { const g = Math.exp(-(((this.vs[i] - v) / 0.13) ** 2)) * Math.min(1, i / 5); this.goal[i] = Math.max(0.14 - this.base[i], Math.min(0.5, this.goal[i] + d * g)); } }
  reset() { this.goal.fill(0); this.repaint(); }
  dispose() { this.disposables.forEach(d => d.dispose()); }
}

function studio(THREE: T, renderer: Three.WebGLRenderer) {
  const s = new THREE.Scene(), night = dark.matches;
  s.background = new THREE.Color(night ? 0x1a1a1b : 0xc3cfdc);
  const panel = (w: number, h: number, x: number, y: number, z: number, i: number, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(2.4, 6, -5, 2, 3, night ? 8 : 7, night ? 0xfff8ee : 0xffffff); panel(1.2, 6, 5.5, 1, 2, night ? 2.6 : 4, night ? 0xdce8f6 : 0xffffff); panel(8, 5, 0, 7, 0, night ? 2.6 : 2.4, night ? 0xfff6ea : 0xffffff); panel(10, 4, 0, -5, 0, 0.5, night ? 0x55534f : 0xdfe8f2);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.03).texture; g.dispose(); return t;
}

document.querySelectorAll<HTMLElement>("[data-porcelain]").forEach(host => {
  const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); void start(host); } }, { rootMargin: "200px" });
  io.observe(host);
});

async function start(host: HTMLElement) {
  const canvas = host.querySelector("canvas"), forms = (host.dataset.porcelain || "home").split(","), shelf = forms.length > 1;
  if (!canvas) return;
  let THREE: T, renderer: Three.WebGLRenderer;
  try { THREE = await import("three"); renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { host.classList.add("no-gl"); return; }
  await document.fonts?.ready;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.setPixelRatio(Math.min(2, Math.max(1.75, devicePixelRatio || 1)));
  const small = innerWidth < 760, scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(shelf ? 18 : 22, 1, 0.1, 60);
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-3, 5, 5); scene.add(key);
  const GAP = 2.05, blob = document.createElement("canvas"); blob.width = blob.height = 128;
  const bc = blob.getContext("2d"); if (bc) { const g = bc.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, "rgba(8,16,60,.55)"); g.addColorStop(0.45, "rgba(8,16,60,.2)"); g.addColorStop(1, "rgba(8,16,60,0)"); bc.fillStyle = g; bc.fillRect(0, 0, 128, 128); }
  const shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(blob), transparent: true, depthWrite: false });
  const theme = () => { scene.environment?.dispose(); scene.environment = studio(THREE, renderer); scene.environmentIntensity = dark.matches ? 0.74 : 0.72; key.color.set(dark.matches ? 0xfff6ea : 0xffffff); key.intensity = dark.matches ? 1.25 : 1.1; shadowMat.color.set(dark.matches ? 0x000000 : 0xffffff); };
  theme();
  const items = forms.map((f, i) => {
    const v = new Vessel(THREE, f, shelf || small ? 1024 : 2048), holder = new THREE.Group(), sh = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.5), shadowMat);
    holder.add(v.group); v.group.position.y = v.height / 2; sh.rotation.x = -Math.PI / 2; sh.position.y = -0.002; holder.add(sh); holder.position.x = shelf ? i * GAP : 0; v.group.rotation.y = -0.25; scene.add(holder);
    return { v, holder, form: f, hidden: false, lift: 0, show: 1, spin: 0 };
  });
  const main = items[0], button = host.querySelector<HTMLButtonElement>(".motion-toggle");
  let mode: Mode = "spin", stopped = reduced.matches, visible = true, frame = 0, last = 0, vy = 0, yaw = main.v.motif === "peony" ? 0 : -0.3, tilt = 0, tiltGoal = 0, scroll = 0, scrollGoal = 0, hover = -1, intro = stopped ? 1 : 0, dirty = 3;
  let down: { id: number; x: number; y: number; moved: number; u: number; v: number; side: number } | null = null;
  const span = () => (camera.aspect * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z) * 2;
  const limit = () => Math.max(0, (forms.length - 1) * GAP - span() + GAP * 1.1);
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const need = shelf ? 9.2 : Math.max(7.4, 5.6 / Math.min(1, camera.aspect)); camera.position.set(0, shelf ? 1.35 : 1.5, need); camera.lookAt(0, shelf ? 1.02 : 1.02, 0); camera.updateProjectionMatrix();
    dirty = 2; wake();
  };
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const hit = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(ptr, camera); return ray.intersectObjects(items.map(i => i.v.mesh), false)[0]; };
  const which = (o?: Three.Intersection) => (o ? items.findIndex(i => i.v.mesh === o.object) : -1);
  canvas.addEventListener("pointerdown", e => {
    if (e.button) return;
    const h = hit(e); if (!shelf && !h && mode !== "spin") return;
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, u: h?.uv?.x ?? 0, v: h?.uv?.y ?? 0, side: h ? Math.sign(h.point.x) || 1 : 1 };
    if (mode !== "spin") { canvas.setPointerCapture(e.pointerId); e.preventDefault(); } host.classList.add("held"); wake();
  });
  canvas.addEventListener("pointermove", e => {
    if (!down) { if (shelf && e.pointerType === "mouse") { const n = which(hit(e)); if (n !== hover) { hover = n; canvas.style.cursor = n >= 0 ? "pointer" : ""; host.dispatchEvent(new CustomEvent("vesselhover", { detail: n >= 0 ? items[n].form : "" })); wake(); } } return; }
    if (e.pointerId !== down.id) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y; down.x = e.clientX; down.y = e.clientY; down.moved += Math.abs(dx) + Math.abs(dy);
    if (down.moved > 6 && !canvas.hasPointerCapture(e.pointerId)) canvas.setPointerCapture(e.pointerId);
    if (shelf) scrollGoal = Math.max(0, Math.min(limit(), scrollGoal - (dx / host.clientWidth) * span() * 1.25));
    else if (mode === "spin") { vy = dx * 0.009; yaw += vy; tiltGoal = Math.max(-0.25, Math.min(0.5, tiltGoal + dy * 0.004)); }
    else if (mode === "shape") main.v.push(down.v, (dx * down.side) / host.clientHeight * 2.6);
    else { const h = hit(e); if (h?.uv) { paint(h.uv.x, h.uv.y); } }
    wake();
  });
  function paint(u: number, v: number) { if (!down) return; const i = Math.round(v * RINGS); brush(main.v.canvas, u, v, down.u, down.v, main.v.length / (2 * Math.PI * main.v.radius(i)), 0.021); down.u = u; down.v = v; main.v.texture.needsUpdate = true; }
  const up = (e: PointerEvent) => {
    if (!down || e.pointerId !== down.id) return;
    if (shelf && down.moved < 8 && e.type === "pointerup") { const n = which(hit(e)); if (n >= 0) host.dispatchEvent(new CustomEvent("vesselpick", { detail: items[n].form })); }
    down = null; host.classList.remove("held"); wake();
  };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", () => { if (hover >= 0) { hover = -1; wake(); } });
  canvas.addEventListener("keydown", e => {
    const k = e.key; if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(k)) return; e.preventDefault();
    if (shelf) scrollGoal = k === "Home" ? 0 : Math.max(0, Math.min(limit(), scrollGoal + (k === "ArrowRight" || k === "ArrowDown" ? GAP : -GAP)));
    else if (k === "Home") { yaw = tiltGoal = 0; } else if (k === "ArrowLeft" || k === "ArrowRight") yaw += k === "ArrowLeft" ? -0.2 : 0.2; else tiltGoal = Math.max(-0.25, Math.min(0.5, tiltGoal + (k === "ArrowUp" ? -0.08 : 0.08)));
    wake();
  });
  host.querySelectorAll<HTMLButtonElement>("[data-vessel-mode]").forEach(b => b.addEventListener("click", () => {
    mode = b.dataset.vesselMode as Mode; host.dataset.mode = mode; host.querySelectorAll("[data-vessel-mode]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  }));
  host.querySelector("[data-vessel-reset]")?.addEventListener("click", () => { main.v.reset(); yaw = tiltGoal = 0; wake(); });
  host.addEventListener("vesselfilter", e => { const keep = (e as CustomEvent<string[]>).detail; let n = 0; items.forEach(i => { i.hidden = !keep.includes(i.form); if (!i.hidden) i.holder.userData.slot = n++; }); scrollGoal = 0; wake(); });
  items.forEach((i, n) => { i.holder.userData.slot = n; });
  function draw(dt: number) {
    const still = stopped && !down; intro = Math.min(1, intro + dt / 1.5); const ease = 1 - (1 - intro) ** 4;
    if (shelf) {
      scroll += (scrollGoal - scroll) * Math.min(1, dt * 9);
      const start = -span() / 2 + GAP * 0.62;
      items.forEach((i, n) => {
        i.show += ((i.hidden ? 0 : 1) - i.show) * Math.min(1, dt * 8); i.lift += ((n === hover ? 1 : 0) - i.lift) * Math.min(1, dt * 10);
        const x = (limit() > 0 ? start : -((forms.length - 1) * GAP) / 2) + i.holder.userData.slot * GAP; i.holder.position.x += (x - i.holder.position.x) * (i.holder.userData.set ? Math.min(1, dt * 7) : 1); i.holder.userData.set = true;
        i.holder.visible = i.show > 0.02; i.holder.scale.setScalar(Math.max(0.001, i.show)); i.v.group.position.y = i.v.height / 2 + i.lift * 0.16 + (1 - Math.min(1, ease * 1.6 - Math.min(0.6, n * 0.06) + 0)) * 0;
        i.spin += (still ? 0 : 0.12) * dt + i.lift * dt * 1.6; i.v.group.rotation.y = i.spin - 0.25;
      });
      camera.position.x = scroll; 
    } else {
      if (!down) { vy *= Math.exp(-dt * 1.6); yaw += vy; } const drift = still ? 0 : mode === "paint" && down ? 0.9 : mode === "paint" ? 0.1 : 0.22; yaw += drift * dt;
      tilt += (tiltGoal - tilt) * Math.min(1, dt * 8); main.holder.rotation.x = tilt; main.v.group.rotation.y = yaw - (1 - ease) * 4;
      main.holder.position.y = -(1 - ease) * 0.35; main.holder.scale.setScalar(0.86 + ease * 0.14); if (main.v.settle()) dirty = 2;
    }
    renderer.render(scene, camera);
  }
  function tick(now: number) {
    frame = 0; if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; draw(dt);
    if (stopped && !down && intro >= 1 && Math.abs(vy) < 1e-4 && Math.abs(scroll - scrollGoal) < 1e-3 && items.every(i => Math.abs(i.show - (i.hidden ? 0 : 1)) < 0.01 && i.lift < 0.01) && dirty-- <= 0) { dirty = 0; return; }
    frame = requestAnimationFrame(tick);
  }
  function wake() { dirty = Math.max(dirty, 30); if (!frame && visible && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(tick); } }
  const label = () => { if (button) { button.setAttribute("aria-pressed", String(stopped)); button.textContent = (stopped ? button.dataset.play : button.dataset.pause) ?? ""; } };
  button?.addEventListener("click", () => { stopped = !stopped; label(); wake(); }); label();
  reduced.addEventListener("change", e => { stopped = e.matches; label(); wake(); });
  dark.addEventListener("change", () => { theme(); wake(); });
  document.addEventListener("visibilitychange", wake); window.addEventListener("pageshow", wake);
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) wake(); }).observe(host);
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); visible = false; }); canvas.addEventListener("webglcontextrestored", () => { visible = true; theme(); resize(); });
  resize(); host.classList.add("ready");
}
