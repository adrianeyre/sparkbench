import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  MeshBasicNodeMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
  type Object3D,
} from 'three/webgpu';

/**
 * Short-lived particle effects for Faults (#39): sparks and a small smoke
 * plume at a short circuit. Animated on the CPU with a few dozen instances,
 * so they cost almost nothing. They are never created under reduced motion.
 */
export interface ParticleEffect {
  readonly object: Object3D;
  /** Advances by `dt` seconds. Returns false once finished. */
  update(dt: number): boolean;
  dispose(): void;
}

/** A small deterministic PRNG so effects look the same every time. */
function prng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

const SPARK_COUNT = 24;
const SPARK_LIFE = 0.8;
const SPARK_BURSTS = 3;
const GRAVITY = -120;

let sparkGeometry: BoxGeometry | null = null;
let sparkMaterial: MeshBasicNodeMaterial | null = null;
let smokeGeometry: SphereGeometry | null = null;

const matrix = new Matrix4();
const position = new Vector3();
const scale = new Vector3();
const rotation = new Quaternion();
const direction = new Vector3();
const FORWARD = new Vector3(0, 0, 1);

/** Sparks spraying up from a point, in a few bursts. */
export class SparkBurst implements ParticleEffect {
  readonly object: InstancedMesh;
  readonly #origin: Vector3;
  readonly #random: () => number;
  readonly #velocity: Vector3[] = [];
  readonly #offset: Vector3[] = [];
  #age = 0;
  #burst = 0;

  constructor(origin: { x: number; y: number; z: number }, seed = 1) {
    sparkGeometry ??= new BoxGeometry(0.35, 0.35, 0.9);
    if (!sparkMaterial) {
      sparkMaterial = new MeshBasicNodeMaterial();
      sparkMaterial.color = new Color(0xffd45c);
      sparkMaterial.blending = AdditiveBlending;
      sparkMaterial.transparent = true;
      sparkMaterial.depthWrite = false;
    }
    this.object = new InstancedMesh(sparkGeometry, sparkMaterial, SPARK_COUNT);
    this.object.name = 'fault-sparks';
    this.object.frustumCulled = false;
    this.object.renderOrder = 3;
    this.#origin = new Vector3(origin.x, origin.y + 0.5, origin.z);
    this.#random = prng(seed * 7919 + 17);
    for (let i = 0; i < SPARK_COUNT; i++) {
      this.#velocity.push(new Vector3());
      this.#offset.push(new Vector3());
    }
    this.#spray();
  }

  #spray(): void {
    const r = this.#random;
    for (let i = 0; i < SPARK_COUNT; i++) {
      const angle = r() * Math.PI * 2;
      const speed = 25 + r() * 35;
      this.#velocity[i]!.set(Math.cos(angle) * speed, 35 + r() * 45, Math.sin(angle) * speed);
      this.#offset[i]!.set(0, 0, 0);
    }
  }

  update(dt: number): boolean {
    this.#age += dt;
    if (this.#age > SPARK_LIFE) {
      this.#burst++;
      if (this.#burst >= SPARK_BURSTS) return false;
      this.#age = 0;
      this.#spray();
    }
    const fade = 1 - this.#age / SPARK_LIFE;
    for (let i = 0; i < SPARK_COUNT; i++) {
      const v = this.#velocity[i]!;
      v.y += GRAVITY * dt;
      const o = this.#offset[i]!.addScaledVector(v, dt);
      position.copy(this.#origin).add(o);
      // Stretch along the direction of travel.
      rotation.setFromUnitVectors(FORWARD, direction.copy(v).normalize());
      scale.set(fade, fade, fade * 1.6);
      matrix.compose(position, rotation, scale);
      this.object.setMatrixAt(i, matrix);
    }
    this.object.instanceMatrix.needsUpdate = true;
    return true;
  }

  dispose(): void {
    this.object.dispose();
  }
}

const SMOKE_COUNT = 10;
const SMOKE_LIFE = 1.6;

/** A short grey plume that rises, spreads and fades. */
export class SmokePlume implements ParticleEffect {
  readonly object: InstancedMesh;
  readonly #material: MeshBasicNodeMaterial;
  readonly #origin: Vector3;
  readonly #puffs: { delay: number; drift: Vector3; size: number }[] = [];
  #age = 0;

  constructor(origin: { x: number; y: number; z: number }, seed = 1) {
    smokeGeometry ??= new SphereGeometry(1, 10, 8);
    this.#material = new MeshBasicNodeMaterial();
    this.#material.color = new Color(0x8b8e94);
    this.#material.transparent = true;
    this.#material.opacity = 0.45;
    this.#material.depthWrite = false;
    this.object = new InstancedMesh(smokeGeometry, this.#material, SMOKE_COUNT);
    this.object.name = 'fault-smoke';
    this.object.frustumCulled = false;
    this.object.renderOrder = 2;
    this.#origin = new Vector3(origin.x, origin.y + 2, origin.z);
    const r = prng(seed * 104729 + 3);
    for (let i = 0; i < SMOKE_COUNT; i++) {
      this.#puffs.push({
        delay: (i / SMOKE_COUNT) * 0.6,
        drift: new Vector3((r() - 0.5) * 6, 14 + r() * 8, (r() - 0.5) * 6),
        size: 1.2 + r() * 1.2,
      });
    }
    this.update(0);
  }

  update(dt: number): boolean {
    this.#age += dt;
    if (this.#age > SMOKE_LIFE) return false;
    this.#material.opacity = 0.45 * (1 - this.#age / SMOKE_LIFE);
    this.#puffs.forEach((puff, i) => {
      const t = Math.max(0, this.#age - puff.delay);
      const s = t > 0 ? puff.size * (0.6 + t * 1.8) : 0;
      position.copy(this.#origin).addScaledVector(puff.drift, t);
      scale.set(s, s, s);
      rotation.identity();
      matrix.compose(position, rotation, scale);
      this.object.setMatrixAt(i, matrix);
    });
    this.object.instanceMatrix.needsUpdate = true;
    return true;
  }

  dispose(): void {
    this.object.dispose();
    this.#material.dispose();
  }
}
