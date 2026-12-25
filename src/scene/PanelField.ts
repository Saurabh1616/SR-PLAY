import {
  Color, DynamicDrawUsage, ExtrudeGeometry, Group, InstancedBufferAttribute, InstancedMesh, MathUtils, Matrix4,
  Object3D, PerspectiveCamera, Plane, Ray, Raycaster, Scene, ShaderMaterial, Shape, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { PRICES } from '../data/labels.ts';
import { focusLayout, GAP, hash, PANEL_H, PANEL_W, playLayout, wallLayout, type Layout, type Slot } from './layouts.ts';
import { PANELS, PANEL_INDEX } from './order.ts';
import { buildAtlas } from './atlas.ts';
import { fragment, vertex } from './shaders.ts';
import { stage } from './stage.ts';

const FOV = 28;
const DISTANCE = 40;
const DEPTH = 0.2;
const { damp, clamp, lerp, smoothstep } = MathUtils;

interface Frame {
  x: number;
  y: number;
  scale: number;
}

function panelGeometry() {
  const r = 0.07;
  const w = PANEL_W / 2;
  const h = PANEL_H / 2;
  const shape = new Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h).quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r).quadraticCurveTo(-w, -h, -w + r, -h);
  const g = new ExtrudeGeometry(shape, {
    depth: DEPTH, curveSegments: 6, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 1,
  });
  g.translate(0, 0, -DEPTH / 2);
  return g;
}

export interface FieldEvents {
  onHover(id: string | null, x: number, y: number): void;
}

/** The whole 3D scene: one instanced mesh, one texture, one draw call. */
export class PanelField {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(FOV, 1, 1, 200);
  private group = new Group();
  private mesh!: InstancedMesh;
  private material!: ShaderMaterial;
  private state!: InstancedBufferAttribute;

  private play: Layout = playLayout(PANELS.length);
  private wall: Layout = this.play;
  private wallKey = '';
  private focused: Layout | null = null;
  private focusKey = '';

  private now: Slot[] = [];
  private lift = new Float32Array(PANELS.length);
  private frame: Frame = { x: 0, y: 0, scale: 0 };

  private pointer = new Vector2(0, 0);
  private pointerPx = { x: 0, y: 0 };
  private pointerOn = 0;
  private pointerSeen = false;
  private pointerBlocked = false;
  private tilt = new Vector2();
  private lamp = new Vector3();
  private lampLocal = new Vector3();
  private ray = new Raycaster();
  private localRay = new Ray();
  private hit = new Plane(new Vector3(0, 0, 1), 0);
  private hovered = -1;

  private raf = 0;
  private last = 0;
  private time = 8;
  private dpr = 1;
  private slowFrames = 0;
  private sampled = 0;
  /** The visitor asked for reduced motion: no drift, no travel, changes are instant. */
  private still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private canHover = matchMedia('(hover: hover)').matches;
  /** No idle movement; frames are drawn only while something is changing. */
  private calm = this.still;
  private settled = 0;
  private dummy = new Object3D();
  private matrix = new Matrix4();
  private abort = new AbortController();
  private canvas: HTMLCanvasElement;
  private events: FieldEvents;

  constructor(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, events: FieldEvents) {
    this.canvas = canvas;
    this.events = events;
    this.renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
    this.camera.position.z = DISTANCE;
    this.scene.add(this.group);
    // Phones get a lower ceiling: same scene, far fewer pixels.
    this.dpr = Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2);
  }

  async start() {
    const { texture, cols, rows } = await buildAtlas(PANELS.map((s) => s.name), this.canHover ? 400 : 256);
    if (this.abort.signal.aborted) return texture.dispose();

    const n = PANELS.length;
    const geometry = panelGeometry();
    const colors = new Float32Array(n * 3);
    const cells = new Float32Array(n * 2);
    PANELS.forEach((s, i) => {
      new Color(PRICES[s.price].hex).toArray(colors, i * 3);
      cells[i * 2] = i % cols;
      cells[i * 2 + 1] = Math.floor(i / cols);
    });
    this.state = new InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(DynamicDrawUsage);
    geometry.setAttribute('aColor', new InstancedBufferAttribute(colors, 3));
    geometry.setAttribute('aCell', new InstancedBufferAttribute(cells, 2));
    geometry.setAttribute('aState', this.state);

    this.material = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        uAtlas: { value: texture },
        uGrid: { value: new Vector2(cols, rows) },
        uPanel: { value: new Vector2(PANEL_W, PANEL_H) },
        uPointer: { value: this.lamp },
        uPointerOn: { value: 0 },
        uTime: { value: 0 },
        uInk: { value: new Color('#0a0b12') },
        uVoid: { value: new Color('#10121c') },
      },
    });
    this.mesh = new InstancedMesh(geometry, this.material, n);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.group.add(this.mesh);
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.abort.signal.aborted) return;

    // Panels fly in from a scattered cloud on the first frame.
    this.now = this.play.slots.map((s, i) =>
      this.still ? { ...s } : { ...s, x: s.x + (hash(i) - 0.5) * 26, y: s.y + (hash(i + 50) - 0.5) * 22, z: -30 - hash(i + 90) * 30, dim: 1 },
    );

    stage.wake = () => this.wake();
    this.resize();
    const { signal } = this.abort;
    addEventListener('resize', () => this.resize(), { signal });
    addEventListener('scroll', () => this.wake(), { signal, passive: true });
    addEventListener('pointermove', this.onPointer, { signal, passive: true });
    addEventListener('pointerdown', this.onPointer, { signal, passive: true });
    document.documentElement.addEventListener('pointerleave', () => { this.pointerSeen = false; this.wake(); }, { signal });
    document.addEventListener('visibilitychange', () => (document.hidden ? this.stop() : this.wake()), { signal });
    this.canvas.addEventListener('webglcontextlost', () => { this.stop(); stage.setStatus('unavailable'); }, { signal });
    this.wake();
  }

  /** Restarts the loop if it was idle. Cheap to call often. */
  wake() {
    this.settled = 0;
    if (!this.raf && !document.hidden && this.mesh) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  private stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  dispose() {
    this.stop();
    stage.wake = () => {};
    this.abort.abort();
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.material.uniforms.uAtlas!.value.dispose();
      this.material.dispose();
      this.mesh.dispose();
    }
    this.renderer.dispose();
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.wake();
  }

  private onPointer = (e: PointerEvent) => {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    this.pointerPx = { x: e.clientX, y: e.clientY };
    this.pointer.set((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2);
    this.pointerSeen = true;
    this.pointerBlocked = !isOpenArea(e.target);
    this.wake();
  };

  /** Which service is at this point on screen, if any. */
  pick(x: number, y: number): string | null {
    if (!this.mesh) return null;
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const i = this.cast(new Vector2((x / w) * 2 - 1, 1 - (y / h) * 2));
    return i < 0 ? null : PANELS[i]!.id;
  }

  /**
   * Hit test against where panels rest, ignoring hover lift and lean. Testing the
   * moving mesh would let a lifted panel slide out from under the cursor and flicker.
   * The gaps count as part of a panel for the same reason.
   */
  private cast(at: Vector2): number {
    this.ray.setFromCamera(at, this.camera);
    const { origin, direction } = this.localRay.copy(this.ray.ray).applyMatrix4(this.matrix.copy(this.group.matrixWorld).invert());
    // Neighbours sit at slightly different depths, which opens slivers between
    // them at an angle. A little slack and nearest-centre wins closes those.
    const slack = GAP / 2 + 0.1;
    let best = -1;
    let nearest = Infinity;
    this.now.forEach((s, i) => {
      if (s.dim > 0.5) return;
      const t = (s.z - origin.z) / direction.z;
      const dx = Math.abs(origin.x + direction.x * t - s.x) / (PANEL_W / 2 + slack) / s.scale;
      const dy = Math.abs(origin.y + direction.y * t - s.y) / (PANEL_H / 2 + slack) / s.scale;
      const d = Math.max(dx, dy);
      if (d <= 1 && d < nearest) [best, nearest] = [i, d];
    });
    return best;
  }

  /** Converts a DOM box into where, and how big, a layout should be in the scene. */
  private frameFor(el: HTMLElement, layout: Layout): Frame {
    const rect = el.getBoundingClientRect();
    const h = this.canvas.clientHeight;
    const unit = (2 * DISTANCE * Math.tan(MathUtils.degToRad(FOV / 2))) / h;
    return {
      x: (rect.left + rect.width / 2 - this.canvas.clientWidth / 2) * unit,
      y: (h / 2 - rect.top - rect.height / 2) * unit,
      scale: Math.min(rect.width / layout.width, rect.height / layout.height) * unit,
    };
  }

  private refreshLayouts() {
    const { wall, matches, focus } = stage.state;
    if (wall) {
      const aspect = wall.clientWidth / Math.max(1, wall.clientHeight);
      const key = `${aspect.toFixed(2)}|${[...matches].join()}`;
      if (key !== this.wallKey) {
        this.wallKey = key;
        this.wall = wallLayout(PANELS.map((s) => matches.has(s.id)), aspect);
      }
    }
    const nextFocus = focus ?? '';
    if (nextFocus !== this.focusKey) {
      this.focusKey = nextFocus;
      this.focused = focus ? focusLayout(PANELS.length, PANEL_INDEX.get(focus) ?? 0) : null;
    }
  }

  private tick = (t: number) => {
    this.raf = 0;
    const elapsed = t - this.last;
    this.last = t;
    // The first frame's timestamp can predate wake(), hence the lower bound.
    const dt = clamp(elapsed / 1000, 0.001, 0.05);
    this.watchSpeed(elapsed);

    const { primary, wall, morph } = stage.state;
    const box = primary && (morph < 1 || !wall) ? primary : wall;
    if (!box) return this.canvas.style.setProperty('visibility', 'hidden');

    this.refreshLayouts();
    const rect = (morph > 0.5 && wall ? wall : box).getBoundingClientRect();
    if (rect.bottom < -80 || rect.top > innerHeight + 80) {
      // Off screen. A scroll wakes the loop again.
      this.canvas.style.visibility = 'hidden';
      return;
    }
    this.canvas.style.visibility = 'visible';

    if (!this.calm) this.time += dt;
    const moved = this.update(dt, primary, wall, morph);
    this.renderer.render(this.scene, this.camera);
    if (stage.status === 'pending') stage.setStatus('live');

    this.settled = moved ? 0 : this.settled + 1;
    if (!this.calm || this.settled < 6) this.raf = requestAnimationFrame(this.tick);
  };

  private update(dt: number, primary: HTMLElement | null, wallEl: HTMLElement | null, morph: number): boolean {
    const base = this.focused ?? this.play;
    const p = wallEl ? (primary ? morph : 1) : 0;
    const from = primary ? this.frameFor(primary, base) : null;
    const to = wallEl && p > 0 ? this.frameFor(wallEl, this.wall) : null;
    const ease = smoothstep(p, 0.15, 0.85);
    const goal: Frame = from && to
      ? { x: lerp(from.x, to.x, ease), y: lerp(from.y, to.y, ease), scale: lerp(from.scale, to.scale, ease) }
      : (from ?? to)!;

    // Position follows the page exactly so the sculpture scrolls with its box.
    const f = this.frame;
    const jump = f.scale === 0;
    const rate = jump ? 1e6 : 9;
    f.x = this.focused || jump ? damp(f.x, goal.x, rate, dt) : damp(f.x, goal.x, 14, dt);
    f.y = goal.y;
    f.scale = damp(f.scale, goal.scale, rate, dt);
    this.group.position.set(f.x, f.y, 0);
    this.group.scale.setScalar(f.scale);

    // Resting pose shows the panels' thickness; the cursor leans it a little further.
    this.pointerOn = damp(this.pointerOn, this.pointerSeen ? 1 : 0, 5, dt);
    const px = this.pointer.x * this.pointerOn;
    const py = this.pointer.y * this.pointerOn;
    this.tilt.x = damp(this.tilt.x, px, 4, dt);
    this.tilt.y = damp(this.tilt.y, py, 4, dt);
    const rest = lerp(this.focused ? -0.42 : -0.36, -0.06, ease);
    const drift = this.calm ? 0 : Math.sin(this.time * 0.35) * 0.05;
    this.group.rotation.set(
      lerp(0.1, 0, ease) - this.tilt.y * 0.12,
      rest + drift + this.tilt.x * (this.focused ? 0.3 : 0.2),
      0,
    );
    this.camera.position.x = this.tilt.x * 1.2;
    this.camera.position.y = this.tilt.y * 0.8;
    this.camera.lookAt(0, 0, 0);
    this.camera.updateMatrixWorld();
    this.group.updateMatrixWorld();

    // Cursor lamp, hovering just in front of the panels.
    this.ray.setFromCamera(this.pointer, this.camera);
    if (this.ray.ray.intersectPlane(this.hit, this.lamp)) this.lamp.z = 1.6;
    this.lampLocal.copy(this.lamp);
    this.group.worldToLocal(this.lampLocal);
    this.material.uniforms.uPointerOn!.value = this.pointerOn;
    this.material.uniforms.uTime!.value = this.time;

    this.updateHover();

    let moving = Math.abs(f.scale - goal.scale) > 0.001 || Math.abs(f.x - goal.x) > 0.005
      || Math.abs(this.tilt.x - px) + Math.abs(this.tilt.y - py) > 0.002;
    const speed = this.still ? 1e6 : 5;

    for (let i = 0; i < this.now.length; i++) {
      const a = base.slots[i]!;
      const b = this.wall.slots[i]!;
      const s = this.now[i]!;
      // Panels leave the triangle one after another rather than all at once.
      const delay = hash(i + 11) * 0.45;
      const m = p === 0 ? 0 : p === 1 ? 1 : smoothstep(clamp((p - delay) / 0.55, 0, 1), 0, 1);
      const arc = Math.sin(m * Math.PI) * (3 + hash(i) * 5);
      const target = {
        x: lerp(a.x, b.x, m),
        y: lerp(a.y, b.y, m),
        z: lerp(a.z, b.z, m) + arc,
        scale: lerp(a.scale, b.scale, m),
        dim: lerp(a.dim, b.dim, m),
      };
      // Each panel has its own inertia, so rearranging looks physical.
      const own = speed * (0.75 + hash(i + 21) * 0.6);
      for (const k of ['x', 'y', 'z', 'scale', 'dim'] as const) {
        if (Math.abs(s[k] - target[k]) > 0.004) moving = true;
        s[k] = damp(s[k], target[k], own, dt);
      }
      this.lift[i] = damp(this.lift[i]!, i === this.hovered ? 1 : 0, this.still ? 1e6 : 12, dt);

      // Panels near the cursor lean away from it, like keys being pressed.
      const dx = s.x - this.lampLocal.x;
      const dy = s.y - this.lampLocal.y;
      const push = this.focused || this.still ? 0 : this.pointerOn * Math.exp(-(dx * dx + dy * dy) * 0.09) * (1 - s.dim);
      const breathe = this.calm ? 0 : Math.sin(this.time * 0.8 + hash(i) * 6.28) * 0.07 * (1 - m);

      this.dummy.position.set(s.x, s.y, s.z + breathe - push * 0.55 + this.lift[i]! * 1.5);
      this.dummy.rotation.set(-dy * push * 0.13, dx * push * 0.13, 0);
      this.dummy.scale.setScalar(s.scale * (1 + this.lift[i]! * 0.12));
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
      this.state.setXY(i, s.dim, this.lift[i]!);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.state.needsUpdate = true;
    return moving;
  }

  private updateHover() {
    const active = this.pointerSeen && !this.pointerBlocked && !this.focused && this.canHover;
    const next = active ? this.cast(this.pointer) : -1;
    if (next !== this.hovered || next >= 0) {
      this.hovered = next;
      this.events.onHover(next < 0 ? null : PANELS[next]!.id, this.pointerPx.x, this.pointerPx.y);
    }
  }

  /** Trades resolution for frame rate, then gives up idle motion if that isn't enough. */
  private watchSpeed(elapsed: number) {
    if (this.calm || elapsed > 1000) return;
    this.sampled++;
    if (elapsed > 26) this.slowFrames++;
    if (this.sampled < 45) return;
    if (this.slowFrames > 25) {
      if (this.dpr > 1) {
        this.dpr = Math.max(1, this.dpr * 0.75);
        this.renderer.setPixelRatio(this.dpr);
      } else {
        this.calm = true;
      }
    }
    this.sampled = 0;
    this.slowFrames = 0;
  }
}

/** True where the page has no text or control of its own, so the panels can react. */
export function isOpenArea(target: EventTarget | null): boolean {
  return target instanceof Element && (target.closest('[data-stage-area]') !== null) && !target.closest('a, button, select, input, h1, h2, p');
}
