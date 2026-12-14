import { MeshPhysicalNodeMaterial, MeshStandardNodeMaterial, type Texture } from 'three/webgpu';
import {
  color,
  float,
  materialColor,
  materialRoughness,
  mix,
  mx_fractal_noise_float,
  mx_noise_float,
  positionLocal,
  positionWorld,
  texture,
  uv,
  vec3,
} from 'three/tsl';

/**
 * All Bench materials are TSL node materials (ADR-0012), shared and cached by key.
 * Colours and roughness live in each material's own uniforms (`m.color`,
 * `m.roughness`, read back through `materialColor` / `materialRoughness`), never
 * as constants in the node graph: a constant is baked into the shader, so every
 * colour would compile its own program, while uniforms let every part with the
 * same finish share one.
 */
const cache = new Map<string, MeshStandardNodeMaterial>();

function cached<T extends MeshStandardNodeMaterial>(key: string, make: () => T): T {
  let material = cache.get(key);
  if (!material) {
    material = make();
    material.name = key;
    cache.set(key, material);
  }
  return material as T;
}

export function plastic(hex: number, roughness = 0.55): MeshStandardNodeMaterial {
  return cached(`plastic:${hex}:${roughness}`, () => {
    const m = new MeshStandardNodeMaterial();
    m.color.setHex(hex);
    m.roughness = roughness;
    m.metalness = 0;
    return m;
  });
}

export function metal(hex = 0xc8ccd0, roughness = 0.3): MeshStandardNodeMaterial {
  return cached(`metal:${hex}:${roughness}`, () => {
    const m = new MeshStandardNodeMaterial();
    m.color.setHex(hex);
    m.roughness = roughness;
    m.metalness = 1;
    return m;
  });
}

// ---------------------------------------------------------------------------
// Real-part finishes: what electronic parts are actually made of.
// ---------------------------------------------------------------------------

/**
 * Moulded epoxy of a chip package or a black plastic body: near-black, satin,
 * with a faint grain so it never reads as flat CG black.
 */
export function moulded(hex = 0x1c1c1f, roughness = 0.58): MeshStandardNodeMaterial {
  return cached(`moulded:${hex}:${roughness}`, () => {
    const m = new MeshStandardNodeMaterial();
    const grain = mx_noise_float(positionLocal.mul(2.5));
    m.color.setHex(hex);
    m.roughness = roughness;
    m.colorNode = materialColor.add(grain.mul(0.0025));
    m.roughnessNode = materialRoughness.add(grain.mul(0.012));
    m.metalness = 0;
    return m;
  });
}

/**
 * Solder mask over a glass-fibre board: a thin glossy coat of colour, with
 * the copper beneath showing as a faint mottle.
 */
export function solderMask(hex: number): MeshPhysicalNodeMaterial {
  return cached(`mask:${hex}`, () => {
    const m = new MeshPhysicalNodeMaterial();
    const mottle = mx_noise_float(positionLocal.mul(1.8)).mul(0.008);
    m.color.setHex(hex);
    m.colorNode = materialColor.add(mottle);
    m.roughness = 0.45;
    m.metalness = 0;
    m.clearcoat = 0.3;
    m.clearcoatRoughness = 0.42;
    return m;
  }) as MeshPhysicalNodeMaterial;
}

/** A solder mask lit by a canvas: traces, silkscreen and pads drawn on a board's top. */
export function maskPrint(map: Texture, key: string): MeshPhysicalNodeMaterial {
  return cached(`mask-print:${key}`, () => {
    const m = new MeshPhysicalNodeMaterial();
    m.colorNode = texture(map, uv());
    m.roughness = 0.45;
    m.metalness = 0;
    m.clearcoat = 0.3;
    m.clearcoatRoughness = 0.42;
    return m;
  }) as MeshPhysicalNodeMaterial;
}

/** The bare glass-fibre (FR-4) edge of a circuit board. */
export function fibreglass(): MeshStandardNodeMaterial {
  return cached('fr4', () => {
    const m = new MeshStandardNodeMaterial();
    const weave = mx_noise_float(positionLocal.mul(vec3(2, 6, 2))).mul(0.03);
    m.colorNode = color(0xc4bc98).sub(weave);
    m.roughness = 0.75;
    return m;
  });
}

/** Bright solder and tin-plated leads. */
export function tin(): MeshStandardNodeMaterial {
  return metal(0xdcdfe2, 0.22);
}

/** Gold-plated (ENIG) pads and header pins. */
export function goldPlate(): MeshStandardNodeMaterial {
  return metal(0xe3b964, 0.2);
}

/** Nickel-plated steel: USB shells, crystal cans, switch frames. */
export function nickel(): MeshStandardNodeMaterial {
  return metal(0xcfd3d7, 0.16);
}

/**
 * Brushed or stamped metal (an RF shield, a heatsink, a motor can): fine
 * streaks along x in its roughness.
 */
export function brushed(hex = 0xc4c8cd, roughness = 0.3): MeshStandardNodeMaterial {
  return cached(`brushed:${hex}:${roughness}`, () => {
    const m = new MeshStandardNodeMaterial();
    const streak = mx_noise_float(positionLocal.mul(vec3(0.08, 9, 9)));
    m.color.setHex(hex);
    m.roughness = roughness;
    m.colorNode = materialColor.add(streak.mul(0.025));
    m.roughnessNode = materialRoughness.add(streak.mul(0.1));
    m.metalness = 1;
    return m;
  });
}

/** Ceramic body of a chip capacitor, or any fired-clay part. */
export function ceramic(hex = 0xb59a72): MeshStandardNodeMaterial {
  return plastic(hex, 0.62);
}

/** The near-black inside of a socket, a USB port or a hole. */
export function cavity(): MeshStandardNodeMaterial {
  return plastic(0x060607, 0.95);
}

/**
 * Materials lit by the scene's lamps alone, not the studio reflections
 * (environment.ts). Those are for the parts' metal and gloss; on the bench top
 * they would lift it out of the look each theme was tuned to, and on a lamp
 * (an LED lens, a display segment) they would wash out the dark-when-off,
 * bright-when-on contrast that shows current flowing (#40). Classes rather than
 * a patched method, so `clone()` (the scene clones lamps per Component) keeps it.
 */
class LampLitStandard extends MeshStandardNodeMaterial {
  override setupEnvironment(): null {
    return null;
  }
}

class LampLitPhysical extends MeshPhysicalNodeMaterial {
  override setupEnvironment(): null {
    return null;
  }
}

/** Clear-ish coloured epoxy for LED lenses. */
export function epoxy(hex: number): MeshPhysicalNodeMaterial {
  return cached(`epoxy:${hex}`, () => {
    const m = new LampLitPhysical();
    m.color.setHex(hex);
    m.roughness = 0.15;
    m.metalness = 0;
    m.transparent = true;
    m.opacity = 0.85;
    m.clearcoat = 1;
    return m;
  }) as MeshPhysicalNodeMaterial;
}

/** See-through coloured plastic, e.g. a relay's case (#76). */
export function translucent(hex: number, opacity = 0.5): MeshStandardNodeMaterial {
  return cached(`translucent:${hex}:${opacity}`, () => {
    const m = new MeshStandardNodeMaterial();
    m.color.setHex(hex);
    m.roughness = 0.25;
    m.metalness = 0;
    m.transparent = true;
    m.opacity = opacity;
    m.depthWrite = false;
    return m;
  });
}

/** Wood-grain table top made in code from noise (no image files). */
export function benchWood(): MeshStandardNodeMaterial {
  return cached('bench:wood', () => {
    const m = new LampLitStandard();
    const p = positionWorld.mul(vec3(0.006, 0, 0.09));
    const grain = mx_noise_float(
      vec3(p.x, float(0), p.z.add(mx_fractal_noise_float(positionWorld.mul(0.012)).mul(1.2))),
    );
    const fine = mx_noise_float(positionWorld.mul(0.6)).mul(0.04);
    m.colorNode = mix(
      color(0xa77b52),
      color(0x7d5634),
      grain.mul(0.5).add(0.5).add(fine).clamp(0, 1),
    );
    m.roughness = 0.8;
    return m;
  });
}

/** Dark lab theme (#110): a black anti-static mat with a faint rubbery speckle. */
export function benchMat(): MeshStandardNodeMaterial {
  return cached('bench:mat', () => {
    const m = new LampLitStandard();
    const speckle = mx_noise_float(positionWorld.mul(0.8)).mul(0.015);
    m.colorNode = color(0x202428).add(speckle);
    m.roughness = 0.95;
    return m;
  });
}

/** Blueprint theme (#110): a deep blue drawing sheet with a 10 mm grid and 50 mm major lines. */
export function benchBlueprint(): MeshStandardNodeMaterial {
  return cached('bench:blueprint', () => {
    const m = new LampLitStandard();
    const line = (pitch: number, width: number) => {
      const p = positionWorld.xz.div(pitch);
      const d = p.sub(p.round()).abs().mul(pitch);
      return d.x.min(d.y).lessThan(width).select(float(1), float(0));
    };
    const grid = line(10, 0.25).mul(0.35).max(line(50, 0.45).mul(0.7));
    m.colorNode = mix(color(0x0f3566), color(0x7fa8dc), grid);
    m.roughness = 0.9;
    return m;
  });
}

/** Breadboard body: off-white plastic with a faint mottled texture. */
export function breadboardPlastic(): MeshStandardNodeMaterial {
  return cached('breadboard:body', () => {
    const m = new MeshStandardNodeMaterial();
    const speckle = mx_noise_float(positionWorld.mul(1.5)).mul(0.02);
    m.colorNode = color(0xf1efe8).sub(speckle);
    m.roughness = 0.7;
    return m;
  });
}

/** A material showing a canvas texture (silkscreen labels). */
export function printed(map: Texture, key: string): MeshStandardNodeMaterial {
  return cached(`printed:${key}`, () => {
    const m = new MeshStandardNodeMaterial();
    m.colorNode = texture(map, uv());
    m.transparent = true;
    m.roughness = 0.7;
    m.depthWrite = false;
    return m;
  });
}

/**
 * A light-emitting part (display segment, RGB LED lens). Never cached: each
 * one is its own instance so the scene can make it glow on its own.
 */
export function lightMaterial(
  hex: number,
  emissive: number,
  options: { readonly translucent?: boolean } = {},
): MeshStandardNodeMaterial {
  const m = options.translucent ? new LampLitPhysical() : new LampLitStandard();
  m.color.setHex(hex);
  m.roughness = options.translucent ? 0.2 : 0.5;
  m.metalness = 0;
  m.emissive.setHex(emissive);
  m.emissiveIntensity = 0;
  if (options.translucent) {
    m.transparent = true;
    m.opacity = 0.9;
  }
  m.name = `light:${hex}`;
  return m;
}

/** Translucent tint for placement previews. */
export function ghost(valid: boolean): MeshStandardNodeMaterial {
  return cached(`ghost:${valid}`, () => {
    const m = new MeshStandardNodeMaterial();
    m.color.setHex(valid ? 0x3fb950 : 0xe5534b);
    m.transparent = true;
    m.opacity = 0.55;
    m.depthWrite = false;
    return m;
  });
}

export const BAND_HEX: Readonly<Record<string, number>> = {
  black: 0x111111,
  brown: 0x6b3a1e,
  red: 0xc0221b,
  orange: 0xe8730c,
  yellow: 0xf2c80f,
  green: 0x1f8a3b,
  blue: 0x1f4fbf,
  violet: 0x7a3fb5,
  grey: 0x8a8a8a,
  white: 0xf5f5f5,
  gold: 0xc9a227,
  silver: 0xbfc4c9,
};

export const LED_HEX: Readonly<Record<string, number>> = {
  red: 0xff2a1a,
  yellow: 0xffd21a,
  green: 0x2bd94a,
  blue: 0x2a6bff,
  white: 0xf4f7ff,
};

/** Rings drawn on the Board around a selected, keyboard-focused or hinted Component. */
export type HighlightKind = 'select' | 'focus' | 'hint';

const HIGHLIGHT_HEX: Readonly<Record<HighlightKind, number>> = {
  select: 0x58a6ff,
  focus: 0xffd33d,
  hint: 0xf0883e,
};

export function highlight(kind: HighlightKind): MeshStandardNodeMaterial {
  return cached(`highlight:${kind}`, () => {
    const m = new MeshStandardNodeMaterial();
    m.color.setHex(HIGHLIGHT_HEX[kind]);
    m.emissive.setHex(HIGHLIGHT_HEX[kind]);
    m.emissiveIntensity = 0.6;
    m.transparent = true;
    m.opacity = kind === 'hint' ? 0.35 : 0.85;
    m.depthWrite = false;
    return m;
  });
}
