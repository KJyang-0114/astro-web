import { Color, Raycaster, Scene, Vector2, Vector3 } from "three";
import { Book, PD, PW, Spread, TOP, type SceneDef } from "./book";
import { hasScene, sceneFor } from "./scenes";
import { backdrop, LAMP, mood, wall } from "./set";
import { desktop, phone, Stage } from "./stage";
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
interface Slot { name: string; def: SceneDef; spread: Spread; wall: Color; tone: Color; cover: Color; done: boolean; job?: Promise<void> }
/** 換到別的網址時，同一本書翻到那一頁的場景。 */
type Visit = (names: string[], back: boolean) => void;
const visits = new WeakMap<HTMLElement, Visit>();
/** 網址對應的場景。 */
const inside = (path: string) => path.replace(/^\/book(?=\/|$)/, "") || "/";
export const sceneOf = (path: string) => { const [a, b] = inside(path).replace(/\/$/, "").split("/").filter(Boolean); return !a ? "city" : a === "projects" ? b ?? "discord" : a; };
export async function mountPopup(host: HTMLElement) {
  const canvas = host.querySelector<HTMLCanvasElement>("canvas"), frame = host.querySelector<HTMLElement>(".popup-frame"); if (!canvas || !frame) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)"), night = matchMedia("(prefers-color-scheme: dark)"), coarse = matchMedia("(pointer: coarse)").matches || innerWidth < 700;
  const list = () => (host.dataset.popup ?? "").split(",").filter(Boolean); let asked: { names: string[]; back: boolean } | null = null;
  visits.set(host, (names, back) => { asked = { names, back }; });
  let stage: Stage; try { stage = new Stage(canvas, coarse ? phone : desktop); } catch { host.classList.add("no-webgl"); return; }
  await Promise.race([Promise.all([document.fonts.load('400 40px "Lexend Paper"'), document.fonts.load('300 40px "Lexend Paper"')]), new Promise(done => setTimeout(done, 1500))]);
  // 裁好的跨頁都留著，回到同一頁時不用重做。
  const scene = new Scene(), shelf = new Map<string, Slot>(), detail = coarse ? 210 : 330;
  const slot = (name: string): Slot => { let s = shelf.get(name); if (!s) { const def = sceneFor(name), tone = new Color(def.stock); s = { name, def, spread: new Spread(stage, def, detail), wall: wall(def.stock), tone, cover: tone.clone().multiplyScalar(.725), done: false }; shelf.set(name, s); } return s; };
  let slots = list().map(slot), n = slots.length, book = new Book(stage, slots.map(s => s.spread), slots[0].def.stock), passing = false;
  const paper = slots[0].wall.clone(), set = backdrop(stage, paper), bounce = slots[0].tone.clone(); scene.add(set, book.group);
  // 開合狀態：turn 是現在的位置，goal 是想去的整數頁，v 是速度。
  let turn = 0, goal = 0, v = 0, pull = 0, dragging = false, paused = reduce.matches, running = false, visible = true, ready = false, lost = false, last = 0, raf = 0, dirty = true, pan = true, slow = 0, calm = coarse ? .8 : 1, ratio = 1, alive = performance.now(), idle = 0, seen = "", glide = 1;
  const eye = { x: 0, y: 0 }, look = { x: 0, y: 0 };
  const near = () => slots[clamp(Math.round(turn), 1, n) - 1], settled = () => Math.abs(turn - goal) < .02 && goal >= 1 && goal <= n;
  const work = async (s: Spread) => { let t = performance.now(); for (const _ of s.build()) { void _; if (performance.now() - t > (running ? 5 : 14)) { await new Promise(done => setTimeout(done, 1)); t = performance.now(); } } };
  const ensure = (s: Slot) => s.job ??= work(s.spread).then(() => { s.done = true; if (ready && slots.includes(s)) { s.spread.alpha = -1; place(); wake(); } });
  const applyMood = () => { stage.mood = mood(night.matches); stage.lampGain = night.matches ? LAMP.dark : LAMP.light; stage.renew(); dirty = true; };
  const box: Vector3[] = []; for (const x of [-PW - .1, PW + .1]) for (const z of [-PD / 2 - .1, PD / 2 + .1]) box.push(new Vector3(x, 0, z)); box.push(new Vector3(-1.9, TOP + 2.2, -1.1), new Vector3(1.9, TOP + 2.2, -1.1));
  let shot = { scale: 1, x: 0, y: 0 }, aim = shot, from = shot;
  const orbit = (x: number, y: number) => { const yaw = x * .13, pitch = .5 - y * .07, r = 15; stage.camera.position.set(Math.sin(yaw) * Math.cos(pitch) * r, .75 + Math.sin(pitch) * r, Math.cos(yaw) * Math.cos(pitch) * r); stage.camera.lookAt(0, .75, 0); stage.camera.updateMatrixWorld(); };
  const measure = () => {
    const r = canvas.getBoundingClientRect(), f = frame.getBoundingClientRect(); if (!r.width || !r.height) return;
    stage.size(r.width, r.height, Math.min(ratio, Math.sqrt(5.4e6 / (r.width * r.height)))); orbit(0, 0); aim = stage.frame(box, { x: (f.left - r.left) / r.width, y: (f.top - r.top) / r.height, w: f.width / r.width, h: f.height / r.height }); if (glide >= 1) shot = aim; pan = true; wake();
  };
  const tint = () => {
    // 翻頁時，背景紙的顏色跟著換。
    const t = clamp(turn - 1, 0, n - 1), i = Math.min(n - 1, Math.floor(t)), k = t - i, a = slots[i], b = slots[Math.min(n - 1, i + 1)]; paper.copy(a.wall).lerp(b.wall, k); bounce.copy(a.tone).lerp(b.tone, k);
    if (passing) book.cover.color.copy(a.cover).lerp(b.cover, k);
    const here = near(), open = 1 - Math.min(1, Math.abs(turn - slots.indexOf(here) - 1) * 2.4); stage.lamps = (here.def.lamps ?? []).map(l => ({ ...l, power: l.power * open }));
  };
  const place = () => { book.pose(turn); tint(); host.style.setProperty("--open", String(clamp(turn, 0, 1))); stage.moved(); dirty = true; };
  const label = () => {
    const en = document.documentElement.lang.startsWith("en"), $ = (q: string) => host.querySelector<HTMLButtonElement>(q), button = $(".motion-toggle"), prev = $('[data-turn="-1"]'), next = $('[data-turn="1"]');
    if (button) { button.textContent = en ? (paused ? "Play motion ▷" : "Pause motion Ⅱ") : paused ? "播放動效 ▷" : "暫停動效 Ⅱ"; button.setAttribute("aria-pressed", String(paused)); }
    if (passing) return; if (prev) prev.disabled = goal <= 0; if (next) next.disabled = goal > n; host.dataset.page = String(goal);
    host.dispatchEvent(new CustomEvent("popuppage", { detail: goal }));
  };
  // 0 是封面朝上闔著，n + 1 是封底朝上闔著。
  const go = (page: number) => {
    const to = clamp(page, 0, n + 1), s = slots[clamp(to, 1, n) - 1]; if (!s.done) { const mine = slots; void ensure(s).then(() => { if (slots === mine) go(to); }); return; }
    if (to !== goal && to >= 1 && to <= n && s !== near()) { s.spread.cue(); seen = ""; } goal = to; alive = performance.now(); label(); if (paused) { turn = goal; v = 0; slots.forEach(k => { k.spread.still(); k.spread.finish(); }); place(); if (passing && near() === final[0]) arrive(); } wake();
  };
  /** 換成另一組跨頁，書的外觀不變。 */
  const bind = (next: Slot[], at: number) => { book.dispose(); slots = next; n = next.length; book = new Book(stage, next.map(s => s.spread), next[0].def.stock); scene.add(book.group); turn = goal = at; next.forEach(s => { s.spread.alpha = -1; }); stage.renew(); };
  let final: Slot[] = [], later = 0;
  const arrive = () => { const here = near(); passing = false; bind(final, final.indexOf(here) + 1); place(); label(); void rest(); if (later) { const to = later; later = 0; go(to); } };
  const rest = async () => { const mine = slots; for (const s of mine) { if (s.done) continue; do await new Promise(done => setTimeout(done, 350)); while (slots === mine && (Math.abs(v) > .05 || glide < 1)); if (slots !== mine) return; await ensure(s); } };
  const visit: Visit = (names, back) => {
    later = 0;
    if (passing) { passing = false; const here = slots[clamp(goal, 1, n) - 1]; bind([here], 1); }
    const here = near(), next = names.map(slot); final = next; v = 0; pull = 0; dragging = false; id = -1; alive = performance.now(); host.classList.remove("dragging");
    const old = canvas.getBoundingClientRect(), k = (last_.height / 2) * shot.scale, cx = last_.left + (last_.width / 2) * (1 + shot.x), cy = last_.top + (last_.height / 2) * (1 - shot.y);
    from = { scale: (k * 2) / old.height, x: ((cx - old.left) * 2) / old.width - 1, y: 1 - ((cy - old.top) * 2) / old.height }; glide = paused ? 1 : 0; shot = paused ? shot : from;
    if (next[0] === here) { bind(next, 1); label(); void rest(); }
    else { passing = true; bind(back ? [next[0], here] : [here, next[0]], back ? 2 : 1); go(back ? 1 : 2); label(); }
    place(); measure(); if (glide < 1) shot = from; orbit(eye.x, eye.y); stage.lens(shot); stage.moved(); stage.render(scene, bounce); stage.develop(); wake();
  };
  let last_ = canvas.getBoundingClientRect();
  document.addEventListener("astro:before-swap", () => { last_ = canvas.getBoundingClientRect(); });
  const tick = (now: number) => {
    raf = 0; if (!ready || lost || !visible || document.hidden) { running = false; return; }
    const span = now - last, dt = Math.min(.034, span / 1000 || .016); last = now; let busy = false;
    const want = clamp(goal + pull, 0, n + 1);
    if (Math.abs(want - turn) > .0004 || Math.abs(v) > .002) {
      const before = v, stiff = dragging ? 130 : 34, damp = dragging ? 22 : 7.4; let left = dt;
      while (left > 0) { const h = Math.min(left, .008); v += ((want - turn) * stiff - v * damp) * h; turn += v * h; left -= h; }
      // 書頁落到底會輕輕彈一下，紙片把這一下吸收成搖晃。
      const lands = goal >= 1 && goal <= n, all = (fn: (s: Spread) => void) => slots.forEach(s => { if (s.spread.group.visible) fn(s.spread); });
      if (!dragging && pull === 0 && (before > 0 ? turn > goal && turn - goal < .3 : before < 0 && turn < goal && goal - turn < .3)) { if (lands) all(s => s.shake(-v * .55)); turn = goal; v *= -.2; } else if (turn > n + 1 || turn < 0) { turn = clamp(turn, 0, n + 1); v *= -.15; } else all(s => s.shake((before - v) * .16));
      place(); busy = true;
    } else if (turn !== want) { turn = want; v = 0; place(); }
    if (passing && near() === final[0] && settled() && Math.abs(v) < .4 && pull === 0) { const spin = v; arrive(); v = spin; busy = true; }
    // 翻開之後演一段；之後紙片輕輕擺著，一陣子沒人理就慢慢停下來省電。
    const here = near(), awake = !paused && !coarse && settled() && now - alive < 14000; idle += ((awake || here.spread.playing ? 1 : 0) - idle) * Math.min(1, dt * 2.2); if (idle < .004) idle = 0;
    if (!paused && here.done && turn > .72 && turn < n + .28 && Math.abs(turn - goal) < .28 && seen !== here.name) { seen = here.name; here.spread.play(here.spread.clock.p === 0); }
    for (const { spread: s } of slots) if (s.group.visible) { const a = s.step(dt), b = !paused && s.run(dt, idle, look); if (a || b) { busy = true; stage.moved(); } }
    if (glide < 1) { glide = Math.min(1, glide + dt / .85); const k = 1 - (1 - glide) ** 3; shot = { scale: from.scale + (aim.scale - from.scale) * k, x: from.x + (aim.x - from.x) * k, y: from.y + (aim.y - from.y) * k }; pan = true; busy = true; }
    const ease = 1 - Math.exp(-dt * 5), dx = paused ? 0 : look.x - eye.x, dy = paused ? 0 : look.y - eye.y;
    if (Math.abs(dx) + Math.abs(dy) > .003) { eye.x += dx * ease; eye.y += dy * ease; pan = true; busy = true; }
    if (pan) { orbit(eye.x, eye.y); stage.lens(shot); stage.panned(); pan = false; dirty = true; }
    stage.pace = Math.abs(v) > .06 || glide < 1 || dragging ? Math.min(calm, .72) : calm;
    if (busy || dirty || !stage.settled) { stage.render(scene, bounce); stage.develop(); dirty = false; }
    // 掉幀就把動態時的算圖比例調低，順了再慢慢調回；停下來一律回到全細節。
    if (busy && span < 200) { if (span > 21) { if (++slow > 3 && calm > .5) { calm = Math.max(.5, calm - .12); slow = 0; } } else { slow = Math.max(0, slow - .1); if (calm < 1) calm = Math.min(1, calm + .0006); } }
    if (busy || !stage.settled || dragging) raf = requestAnimationFrame(tick); else running = false;
  };
  function wake() { if (running || !ready || lost || !visible || document.hidden) return; running = true; last = performance.now() - 16; raf = requestAnimationFrame(tick); }
  host.addEventListener("popupgoto", e => { const to = (e as CustomEvent<number>).detail; if (passing) later = to; else if (to !== goal) go(to); });
  // ——— 操作 ———
  const ray = new Raycaster(), spot = new Vector2(); let px = 0, sx = 0, moved = 0, id = -1, hover = 0;
  const hit = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); spot.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(spot, stage.camera); return ray.intersectObjects(book.targets, true)[0]; };
  const touch = (e: PointerEvent, power: number) => { const h = hit(e); if (h) { slots.forEach(({ spread: s }) => { if (s.group === h.object.parent) s.poke(h.object, power * clamp(h.point.y - TOP + .35, .3, 1.6)); }); wake(); } return h; };
  canvas.addEventListener("pointerdown", e => { if (e.button || id >= 0 || passing) return; id = e.pointerId; sx = px = e.clientX; moved = 0; });
  addEventListener("pointermove", e => {
    if (e.pointerType !== "touch" && !paused) { const r = host.getBoundingClientRect(); if (e.clientY < r.bottom && e.clientY > r.top) { look.x = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); look.y = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); alive = performance.now(); wake(); } }
    if (id === e.pointerId) {
      const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); px = e.clientX;
      if (!dragging && moved > 7) { dragging = true; host.classList.add("dragging"); try { canvas.setPointerCapture(id); } catch { /* 指標已離開 */ } }
      if (dragging) { const w = Math.max(320, frame.clientWidth) * .8; pull = clamp(-dx / w, goal > 0 ? -1 : 0, goal <= n ? 1 : 0); wake(); }
    } else if (e.target === canvas && !paused && e.pointerType === "mouse" && !dragging) {
      const speed = e.clientX - px; px = e.clientX; const now = performance.now(); if (Math.abs(speed) > 5 && now - hover > 110) { hover = now; touch(e, -Math.min(.32, Math.abs(speed) * .012)); }
    }
  });
  const release = (e: PointerEvent) => {
    if (e.pointerId !== id) return; id = -1; if (!dragging) { if (e.type === "pointerup" && moved < 7) { if (goal < 1) go(1); else if (goal > n) go(n); else { touch(e, -.95); alive = performance.now(); if (!paused) near().spread.play(); wake(); } } return; }
    dragging = false; host.classList.remove("dragging"); const p = pull; pull = 0; if (Math.abs(p) > .28 && goal + Math.sign(p) >= 0 && goal + Math.sign(p) <= n + 1) go(goal + Math.sign(p)); else if (paused) { turn = goal; v = 0; place(); } wake();
  };
  addEventListener("pointerup", release); addEventListener("pointercancel", release); canvas.addEventListener("dragstart", e => e.preventDefault());
  canvas.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); const d = e.key === "ArrowRight" ? 1 : -1; if (!passing) go(goal + d); }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); look.y = eye.y = clamp(eye.y + (e.key === "ArrowUp" ? -.4 : .4), -2.2, 2.2); pan = true; wake(); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (goal < 1) go(1); else if (goal > n) go(n); else if (!paused) { alive = performance.now(); near().spread.play(); wake(); } }
    if (e.key === "Home") { e.preventDefault(); reset(); }
  });
  const reset = () => { look.x = look.y = eye.x = eye.y = 0; pull = 0; pan = true; slots.forEach(s => s.spread.still()); if (!passing) go(1); };
  host.addEventListener("click", e => {
    const b = e.target instanceof Element ? e.target.closest("button") : null; if (!b) return;
    if (b.dataset.turn) { if (!passing) go(goal + Number(b.dataset.turn)); } else if (b.hasAttribute("data-reset")) reset(); else if (b.classList.contains("motion-toggle")) pause(!paused);
  });
  const pause = (on: boolean) => { paused = on; if (on) { look.x = eye.x; look.y = eye.y; turn = goal; v = 0; glide = 1; shot = aim; slots.forEach(s => { s.spread.still(); s.spread.finish(); }); if (ready) { place(); if (passing && near() === final[0]) arrive(); } } else alive = performance.now(); label(); wake(); };
  reduce.addEventListener("change", () => pause(reduce.matches)); night.addEventListener("change", () => { applyMood(); wake(); });
  // 捲動離開時，書會跟著慢慢合起來。
  const follow = () => { if (paused || dragging || passing) return; const r = host.getBoundingClientRect(), k = clamp((-r.top - r.height * .22) / (r.height * .8), 0, 1); const p = goal >= 1 && goal <= n ? -k * .46 : 0; if (Math.abs(p - pull) > .002) { pull = p; wake(); } };
  addEventListener("scroll", follow, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { follow(); wake(); } }, { rootMargin: "40px" }).observe(host);
  document.addEventListener("visibilitychange", wake); addEventListener("pageshow", wake); addEventListener("pagehide", () => { cancelAnimationFrame(raf); running = false; });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); lost = true; running = false; host.classList.remove("ready"); });
  canvas.addEventListener("webglcontextrestored", () => { lost = false; host.classList.add("ready"); stage.moved(); dirty = true; wake(); });
  // 先裁第一個跨頁並打開，其他的在空檔裁好。
  // 第一眼看到的是同角度的照片，立體的書準備好就直接攤開接上去。
  ratio = Math.min(2, devicePixelRatio || 1); applyMood(); await ensure(slots[0]); turn = goal = 1; ready = true; place(); measure(); label(); seen = slots[0].name;
  stage.render(scene, bounce); stage.develop(); new ResizeObserver(measure).observe(host); host.classList.add("ready"); visits.set(host, visit);
  if (asked) { const { names, back } = asked as { names: string[]; back: boolean }; visit(names, back); }
  setTimeout(() => { if (!paused && !passing && goal === 1) near().spread.play(); wake(); }, 650); void rest();
  // 指到標籤或作品連結時，先把那一頁的紙裁好；閒下來也先裁右側標籤的那幾頁。
  const precut = (href: string) => { const url = new URL(href, location.href); if (url.origin === location.origin && hasScene(sceneOf(url.pathname))) return ensure(slot(sceneOf(url.pathname))); };
  document.addEventListener("pointerover", e => { const a = e.target instanceof Element ? e.target.closest("a") : null; if (a) void precut(a.href); }, { passive: true });
  if (coarse) return; await new Promise(done => setTimeout(done, 6000));
  for (const a of document.querySelectorAll<HTMLAnchorElement>(".site-menu a")) { while (document.hidden || near().spread.playing || passing) await new Promise(done => setTimeout(done, 500)); await precut(a.href); await new Promise(done => setTimeout(done, 250)); }
}
document.querySelectorAll<HTMLElement>("[data-popup]").forEach(host => { void mountPopup(host); });
// ——— 換頁：書留在畫面上，其他內容換掉 ———
const ORDER = ["/", "/projects", "/about", "/resume", "/now", "/ai", "/contact"];
const rank = (path: string) => { const p = inside(path).replace(/\/$/, "") || "/", i = ORDER.findIndex(o => o !== "/" && (p === o || p.startsWith(o + "/"))); return p === "/" ? 0 : (i < 0 ? 8 : i) + (p.split("/").length > 2 ? .5 : 0); };
interface Swap extends Event { newDocument: Document; from: URL; to: URL }
let turnBack = false;
document.addEventListener("astro:before-swap", event => {
  const { newDocument, from, to } = event as Swap, old = document.querySelector<HTMLElement>("[data-popup]"), next = newDocument.querySelector<HTMLElement>("[data-popup]"); turnBack = rank(to.pathname) < rank(from.pathname);
  const menu = document.querySelector(".site-header"), fresh = newDocument.querySelector(".site-header"); if (menu && fresh) menu.querySelectorAll("nav a").forEach((a, i) => { const now = fresh.querySelectorAll("nav a")[i]?.getAttribute("aria-current"); if (now) a.setAttribute("aria-current", now); else a.removeAttribute("aria-current"); });
  const out = menu?.querySelector<HTMLAnchorElement>("[data-out]"), way = fresh?.querySelector("[data-out]")?.getAttribute("href"); if (out && way) out.setAttribute("href", way);
  if (!old || !next) return; const state = ["ready", "no-webgl"].filter(c => old.classList.contains(c)); old.className = next.className; old.classList.add(...state); old.dataset.popup = next.dataset.popup;
  const label = next.querySelector("canvas")?.getAttribute("aria-label"); if (label) old.querySelector("canvas")?.setAttribute("aria-label", label);
  for (const part of [".popup-frame", ".popup-tools"]) { const a = old.querySelector(part), b = next.querySelector(part); if (a && b) a.innerHTML = b.innerHTML; }
});
document.addEventListener("astro:after-swap", () => {
  const host = document.querySelector<HTMLElement>("[data-popup]"); if (!host) return; const names = (host.dataset.popup ?? "").split(",").filter(Boolean), visit = visits.get(host);
  if (visit) visit(names, turnBack); else void mountPopup(host);
});
