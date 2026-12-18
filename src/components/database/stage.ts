import { planMotion, rest, type Look, type Plan } from "./plan";
import type { Rect, Scene } from "./scene";
import { inOut, out, TIME } from "./timing";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
type Camera = { x: number; y: number; k: number };

/** From the right edge of a source row to the table made from it. */
function dottedPath(from: Look, to: Look) {
  const x = from.x + from.w;
  const y = from.y + from.h / 2;
  // Stacked: down the right hand margin, then into the top of the table.
  if (to.x < x) return `M${x} ${y}H${to.x + to.w + 10}V${to.y - 22}H${to.x + to.w / 2}V${to.y}`;
  return `M${x} ${y}C${x + 34} ${y} ${to.x - 34} ${to.y + 48} ${to.x} ${to.y + 48}`;
}

/**
 * Moves the nodes React has rendered. Positions are kept here, not read back from the page, so a step that is
 * interrupted carries on from exactly where each row is, and the links can be redrawn on every frame.
 */
export class DbStage {
  speed = 1;
  follow = false;
  /** Largest zoom the camera uses when it fits the scene. */
  maxFit = 1.2;
  private looks = new Map<string, Look>();
  private scene?: Scene;
  private plan?: Plan;
  private clock = 0;
  private last = 0;
  private raf = 0;
  private camera: Camera = { x: 0, y: 0, k: 1 };
  private pan?: { from: Camera; to: Camera; at: number };
  private cue = 0;
  private held = false;

  constructor(
    private view: HTMLElement,
    private world: HTMLElement,
    private links: SVGGElement,
  ) {}

  destroy() {
    cancelAnimationFrame(this.raf);
  }

  /** Put a scene on screen with no movement. */
  show(scene: Scene) {
    this.stop();
    this.scene = scene;
    this.looks = new Map([...scene.nodes.values()].map((n) => [n.id, rest(n)]));
    this.draw();
    this.aim(false);
  }

  /** Move to a scene. Returns how long the movement takes at normal speed. */
  play(scene: Scene): number {
    this.stop();
    this.scene = scene;
    this.plan = planMotion(this.looks, scene);
    for (const t of this.plan.tweens) if (!this.looks.has(t.id)) this.looks.set(t.id, t.from);
    this.clock = 0;
    this.cue = 0;
    this.held = false;
    this.view.style.setProperty("--scan", `${this.plan.scan / this.speed}ms`);
    this.draw();
    if (!this.follow) this.aim(true);
    this.start();
    return this.plan.end;
  }

  aim(animate = true) {
    if (!this.scene) return;
    const target = this.follow
      ? (this.plan?.cues[Math.max(0, this.cue - 1)]?.zone ?? [...this.scene.zones.keys()][0])
      : undefined;
    this.held = false;
    this.look(target ? this.scene.zones.get(target)! : this.scene.bounds, animate);
  }

  zoom(by: number) {
    const { clientWidth: w, clientHeight: h } = this.view;
    const k = clamp(this.camera.k * by, 0.35, 2);
    const f = k / this.camera.k;
    this.held = true;
    this.glide({ k, x: w / 2 - (w / 2 - this.camera.x) * f, y: h / 2 - (h / 2 - this.camera.y) * f }, true);
  }

  drag(dx: number, dy: number) {
    this.held = true;
    this.pan = undefined;
    this.camera = { ...this.camera, x: this.camera.x + dx, y: this.camera.y + dy };
    this.drawCamera();
  }

  private look(box: Rect, animate: boolean) {
    const { clientWidth: w, clientHeight: h } = this.view;
    if (!w || !h) return;
    const k = Math.min((w - 24) / box.w, (h - 20) / box.h, this.maxFit);
    this.glide({ k, x: (w - box.w * k) / 2 - box.x * k, y: (h - box.h * k) / 2 - box.y * k }, animate);
  }

  private glide(to: Camera, animate: boolean) {
    const c = this.camera;
    if (Math.abs(c.x - to.x) + Math.abs(c.y - to.y) + Math.abs(c.k - to.k) * 100 < 0.5) return;
    if (!animate) {
      this.pan = undefined;
      this.camera = to;
      this.drawCamera();
      return;
    }
    this.pan = { from: c, to, at: performance.now() };
    this.start();
  }

  private stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.plan = undefined;
  }

  private start() {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (time: number) => {
    // A background tab must not skip the whole movement when it comes back.
    this.clock += Math.min(64, Math.max(0, time - this.last)) * this.speed;
    this.last = time;
    const plan = this.plan;
    let busy = false;
    if (plan) {
      for (const t of plan.tweens) {
        const raw = (this.clock - t.delay) / t.duration;
        if (raw < 1) busy = true;
        // Before its turn, a visible node waits where it is and a new one stays hidden.
        const p = clamp(raw);
        const m = t.move === "inOut" ? inOut(p) : out(p);
        const o = t.fade === "pop" ? (raw >= 0 ? 1 : t.from.o) : mix(t.from.o, t.to.o, out(p));
        this.looks.set(t.id, {
          x: mix(t.from.x, t.to.x, m),
          y: mix(t.from.y, t.to.y, m),
          w: mix(t.from.w, t.to.w, m),
          h: mix(t.from.h, t.to.h, m),
          s: mix(t.from.s, t.to.s, m),
          o,
        });
        this.element(t.id)?.toggleAttribute("data-moving", raw > 0 && raw < 1);
      }
      if (this.follow && !this.held) {
        const next = plan.cues[this.cue];
        if (next && this.clock >= next.at) {
          this.cue++;
          this.look(this.scene!.zones.get(next.zone)!, true);
        }
      }
      this.draw();
    }
    if (this.pan) {
      const { from, to, at } = this.pan;
      const p = clamp((time - at) / TIME.camera);
      this.camera = { x: mix(from.x, to.x, inOut(p)), y: mix(from.y, to.y, inOut(p)), k: mix(from.k, to.k, inOut(p)) };
      this.drawCamera();
      if (p >= 1) this.pan = undefined;
      else busy = true;
    }
    this.raf = busy ? requestAnimationFrame(this.tick) : 0;
  };

  private element(id: string) {
    return this.world.querySelector<HTMLElement>(`[data-node="${CSS.escape(id)}"]`);
  }

  private drawCamera() {
    const { x, y, k } = this.camera;
    this.world.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    this.view.style.setProperty("--grid", `${22 * k}px`);
    this.view.style.setProperty("--grid-x", `${x}px`);
    this.view.style.setProperty("--grid-y", `${y}px`);
  }

  private draw() {
    for (const el of this.world.querySelectorAll<HTMLElement>("[data-node]")) {
      const look = this.looks.get(el.dataset.node!);
      const hidden = !look || look.o <= 0.01;
      el.style.visibility = hidden ? "hidden" : "visible";
      if (!look || hidden) continue;
      el.style.opacity = look.o.toFixed(3);
      if (el.dataset.kind === "callout") {
        el.style.transform = `translate(${look.x}px, ${look.y}px) translate(-50%, -50%)`;
        continue;
      }
      el.style.transform = `translate(${look.x.toFixed(2)}px, ${look.y.toFixed(2)}px) scaleX(${look.s})`;
      el.style.width = `${look.w}px`;
      el.style.height = `${look.h}px`;
    }
    for (const line of this.links.querySelectorAll<SVGGElement>("[data-dotted]")) {
      const key = line.dataset.dotted!;
      const [row, zone] = key.split(">");
      const from = this.looks.get(row);
      const to = this.looks.get(zone);
      const reach = from && to && this.scene?.dotted?.includes(key) ? Math.min(from.o, to.o) : 0;
      line.style.opacity = String(reach);
      if (from && to && reach > 0) line.firstElementChild?.setAttribute("d", dottedPath(from, to));
    }
    for (const path of this.links.querySelectorAll<SVGGElement>("[data-link]")) {
      const [a, b] = path.dataset.link!.split(">");
      const from = this.looks.get(a);
      const to = this.looks.get(b);
      // The link grows out of the stored row as its copy leaves, and stays attached while rows are sorted.
      const reach = from && to ? clamp((to.x - from.x - from.w) / 40) * Math.min(from.o, to.o) : 0;
      path.style.opacity = String(reach);
      if (!from || !to || reach <= 0) continue;
      const x1 = from.x + from.w;
      const y1 = from.y + from.h / 2;
      const x2 = to.x;
      const y2 = to.y + to.h / 2;
      const bend = (x2 - x1) / 2;
      path.firstElementChild!.setAttribute("d", `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`);
      path.lastElementChild!.setAttribute("cx", String(x1));
      path.lastElementChild!.setAttribute("cy", String(y1));
    }
    const wire = this.links.querySelector<SVGElement>("[data-wire]");
    if (wire) wire.style.opacity = String(this.looks.get("packet")?.o ?? 0);
  }
}
