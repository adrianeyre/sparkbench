import {
  DIGITAL_LOGIC,
  PRIMITIVE_KINDS,
  THERMOSTAT_MODES,
  primitiveTerminals,
  type BoardDefinition,
  type ComponentDefinition,
  type Param,
  type PrimitiveDefinition,
} from './types';
import { isColourValue } from './stimulus-colour';
import { isPictureValue } from './stimulus-picture';

const PARAM_FIELDS = [
  'resistance',
  'capacitance',
  'voltage',
  'seriesResistance',
  'current',
  'saturationCurrent',
  'emissionCoefficient',
  'breakdownVoltage',
  'breakdownCurrent',
  'forwardBeta',
  'reverseBeta',
  'closed',
  'inductance',
] as const;

/** Terminals each primitive kind connects. */
const TERMINAL_COUNT: Partial<Record<string, number>> = {
  resistor: 2,
  capacitor: 2,
  voltageSource: 2,
  currentSource: 2,
  diode: 2,
  switch: 2,
  inductor: 2,
  bjt: 3,
  jfet: 3,
};

/** Returns every problem found; an empty list means the definition is valid. */
export function validateComponentDefinition(def: ComponentDefinition): string[] {
  const errors: string[] = [];
  const pinIds = new Set<string>();
  for (const pin of def.pins) {
    if (pinIds.has(pin.id)) errors.push(`Duplicate Pin id "${pin.id}"`);
    pinIds.add(pin.id);
    // #279: a Bench part's Pins never go in a Hole, so they may sit on the half
    // grid (the micro:bit-style board's 1.27 mm edge connector).
    const grid = def.mount === 'bench' && def.headers === undefined ? 2 : 1;
    if (!Number.isInteger(pin.offset.x * grid) || !Number.isInteger(pin.offset.z * grid)) {
      errors.push(`Pin "${pin.id}" is not on the 2.54 mm grid`);
    }
  }
  // A handheld Bench-mount Component (the IR remote, #234) has none: nothing wires to it.
  if (def.pins.length === 0 && def.mount !== 'bench')
    errors.push('A Component needs at least one Pin');

  for (const [id, schema] of Object.entries(def.settings)) {
    if (schema.type === 'number') {
      if (schema.default < schema.min || schema.default > schema.max) {
        errors.push(
          `Setting "${id}" default ${schema.default} is outside ${schema.min}–${schema.max}`,
        );
      }
      if (schema.allowed && !schema.allowed.includes(schema.default)) {
        errors.push(`Setting "${id}" default is not an allowed value`);
      }
    } else if (schema.type === 'enum' && !schema.options.includes(schema.default)) {
      errors.push(`Setting "${id}" default "${schema.default}" is not an option`);
    }
  }

  const checkParam = (param: Param, where: string): void => {
    if (typeof param === 'number') return;
    const uses = (setting: string) => {
      if (!(setting in def.settings)) errors.push(`${where} uses unknown Setting "${setting}"`);
    };
    if ('setting' in param) uses(param.setting);
    else if ('product' in param) param.product.forEach((p) => checkParam(p, where));
    else if ('sum' in param) param.sum.forEach((p) => checkParam(p, where));
    else if ('complement' in param) checkParam(param.complement, where);
    else if ('quotient' in param) param.quotient.forEach((p) => checkParam(p, where));
    else if ('lookup' in param) uses(param.lookup);
    else if ('flag' in param) uses(param.flag);
    else if ('inverse' in param) checkParam(param.inverse, where);
    else {
      uses(param.ifAtLeast.setting);
      checkParam(param.then, where);
      checkParam(param.else, where);
    }
  };

  const ids = new Set<string>();
  def.electrical.forEach((primitive: PrimitiveDefinition, i) => {
    const where = `Primitive ${i} (${String(primitive.kind)})`;
    if (!(PRIMITIVE_KINDS as readonly string[]).includes(primitive.kind)) {
      errors.push(`${where} is not in the closed primitive set`);
    }
    if (ids.has(primitive.id)) errors.push(`${where} repeats id "${primitive.id}"`);
    ids.add(primitive.id);
    const checkTerminal = (terminal: string) => {
      // `#name` is an internal node of the Component; anything else must be a Pin.
      if (!terminal.startsWith('#') && !pinIds.has(terminal))
        errors.push(`${where} connects to unknown Pin "${terminal}"`);
    };
    primitiveTerminals(primitive).forEach(checkTerminal);
    const expected = TERMINAL_COUNT[primitive.kind];
    const terminalCount = primitiveTerminals(primitive).length;
    if (expected !== undefined && terminalCount !== expected)
      errors.push(`${where} needs ${expected} terminals, not ${terminalCount}`);
    const fields = primitive as unknown as Record<string, Param | undefined>;
    for (const field of PARAM_FIELDS) {
      const param = fields[field];
      if (param !== undefined) checkParam(param, where);
    }
    if (primitive.kind === 'currentSource' && primitive.control) {
      primitive.control.terminals.forEach(checkTerminal);
      checkParam(primitive.control.gain, where);
    }
    if (primitive.kind === 'voltageSource' && primitive.sine) {
      checkParam(primitive.sine.amplitude, where);
      checkParam(primitive.sine.frequency, where);
    }
    const stimuli =
      primitive.kind === 'switch'
        ? [primitive.stimulus, primitive.thermostat?.stimulus]
        : primitive.kind === 'resistor'
          ? [primitive.response?.stimulus]
          : primitive.kind === 'currentSource'
            ? [primitive.scaleBy?.stimulus]
            : [];
    for (const stimulus of stimuli) {
      if (stimulus !== undefined && !(stimulus in (def.stimuli ?? {})))
        errors.push(`${where} uses undeclared Stimulus "${stimulus}"`);
      // A colour is for a sensor's logic to read (ADR-0088), not a switch or a resistance.
      else if (stimulus !== undefined && def.stimuli?.[stimulus]?.type === 'colour')
        errors.push(`${where} can't follow the colour Stimulus "${stimulus}"`);
    }
    // ADR-0069: heat, thermostats, time switches and converters.
    if (primitive.kind === 'resistor' && primitive.heat) {
      const { ratedPower, ratedTemperature, timeConstant } = primitive.heat;
      [ratedPower, ratedTemperature, timeConstant].forEach((p) => checkParam(p, where));
    }
    if (primitive.kind === 'switch' && primitive.thermostat) {
      const t = primitive.thermostat;
      checkParam(t.setTemperature, where);
      checkParam(t.differential, where);
      const mode = t.modeSetting === undefined ? undefined : def.settings[t.modeSetting];
      if (
        t.mode === undefined &&
        (mode?.type !== 'enum' || mode.options.some((o) => !THERMOSTAT_MODES.includes(o as never)))
      )
        errors.push(`${where} thermostat mode must be an enum Setting of thermostat modes`);
      if (t.stimulus !== undefined && def.stimuli?.[t.stimulus]?.type !== 'number')
        errors.push(`${where} thermostat Stimulus must be a number`);
    }
    if (primitive.kind === 'switch' && primitive.timer) {
      checkParam(primitive.timer.on, where);
      checkParam(primitive.timer.off, where);
    }
    if (
      primitive.kind === 'switch' &&
      [primitive.control, primitive.thermostat, primitive.timer, primitive.stimulus].filter(
        (x) => x !== undefined,
      ).length > 1
    )
      errors.push(`${where} can follow only one of a coil, a thermostat, a timer or a Stimulus`);
    if (primitive.kind === 'currentSource' && primitive.converter) {
      const c = primitive.converter;
      [c.efficiency, c.idlePower, c.startVoltage, c.stopVoltage].forEach((p) =>
        checkParam(p, where),
      );
      if (def.electrical.find((p) => p.id === c.output)?.kind !== 'voltageSource')
        errors.push(`${where} converter output must be a voltage source primitive`);
      if (def.electrical.find((p) => p.id === c.enable)?.kind !== 'switch')
        errors.push(`${where} converter enable must be a switch primitive`);
      if (!(c.retryAfter > 0)) errors.push(`${where} converter needs a retry time above 0`);
    }
    if (primitive.kind === 'switch' && primitive.threshold) {
      const { closeAtOrBelow, openAbove } = primitive.threshold;
      if (!(openAbove > closeAtOrBelow))
        errors.push(`${where} must open above the distance it closes at (hysteresis)`);
      if (def.stimuli?.[primitive.stimulus ?? '']?.type !== 'number')
        errors.push(`${where} has a threshold but its Stimulus is not a number`);
    }
    if (primitive.kind === 'switch' && primitive.control) {
      const { pullIn, dropOut } = primitive.control;
      const coil = def.electrical.find((p) => p.id === primitive.control!.primitive);
      if (coil?.kind !== 'inductor' && coil?.kind !== 'voltageSource')
        errors.push(
          `${where} must be controlled by an inductor primitive (its coil) or a voltage source (an ammeter)`,
        );
      if (!(pullIn > dropOut && dropOut > 0))
        errors.push(`${where} must pull in above its drop-out current, which must be above 0`);
      if (primitive.stimulus !== undefined)
        errors.push(`${where} can't follow both a coil and a Stimulus`);
    }
    if (primitive.kind === 'voltageSource' && primitive.waveform) {
      const w = primitive.waveform;
      for (const param of [w.frequency, w.amplitude, w.offset, ...(w.duty ? [w.duty] : [])])
        checkParam(param, where);
      if (def.settings[w.shapeSetting]?.type !== 'enum')
        errors.push(`${where} waveform shape must be an enum Setting`);
    }
    if (primitive.kind === 'digitalBlock') {
      if (!(DIGITAL_LOGIC as readonly string[]).includes(primitive.logic))
        errors.push(`${where} has unknown logic "${primitive.logic}"`);
      if (!(primitive.propagationDelay > 0))
        errors.push(`${where} needs a propagation delay above 0`);
      if (!(primitive.outputResistance > 0))
        errors.push(`${where} needs an output resistance above 0`);
    }
  });

  for (const [id, schema] of Object.entries(def.stimuli ?? {})) {
    if (
      schema.type === 'number' &&
      (schema.default < schema.min || schema.default > schema.max || !(schema.step > 0))
    )
      errors.push(`Stimulus "${id}" default or step is out of range`);
    if (
      schema.type === 'choice' &&
      !(Number.isInteger(schema.default) && schema.options[schema.default] !== undefined)
    )
      errors.push(`Stimulus "${id}" default is not one of its options`);
    if (schema.type === 'colour' && !isColourValue(schema.default))
      errors.push(`Stimulus "${id}" default is not a colour (r, g, b 0–255, brightness 0–1)`);
    // #279: a picture Stimulus starts on a built-in picture (ADR-0114).
    if (schema.type === 'picture' && !isPictureValue(schema.default))
      errors.push(`Stimulus "${id}" default is not a built-in picture`);
    // A choice (#241) is an option's index.
    if (
      schema.type === 'choice' &&
      (schema.options.length === 0 ||
        !Number.isInteger(schema.default) ||
        schema.default < 0 ||
        schema.default >= schema.options.length)
    )
      errors.push(`Stimulus "${id}" default is not one of its options`);
  }

  for (const group of def.internalShorts ?? []) {
    for (const pin of group)
      if (!pinIds.has(pin)) errors.push(`Internal short uses unknown Pin "${pin}"`);
  }
  if (def.referencePin && !pinIds.has(def.referencePin))
    errors.push(`Reference Pin "${def.referencePin}" is not a Pin`);

  const primitive = (id: string) => def.electrical.find((p) => p.id === id);
  const ratings = def.ratings;
  if (ratings?.ratedPrimitive !== undefined && !primitive(ratings.ratedPrimitive))
    errors.push(`Rated primitive "${ratings.ratedPrimitive}" does not exist`);
  for (const channel of ratings?.ratedChannels ?? []) {
    if (!primitive(channel.primitive))
      errors.push(`Rated channel "${channel.primitive}" is not a primitive`);
  }
  for (const param of [
    ratings?.maxCurrent,
    ratings?.continuousCurrent,
    ratings?.maxVoltage,
    ratings?.maxReverseVoltage,
    ratings?.maxPower,
  ]) {
    if (param !== undefined) checkParam(param, 'Ratings');
  }
  for (const light of def.lights ?? []) {
    // A hot filament (ADR-0069) is a heated resistor; a filament lamp (#193) is lit by a
    // resistor's power; every other light by a diode's current.
    const lit = primitive(light.primitive);
    if (light.filament) {
      if (lit?.kind !== 'resistor' || !lit.heat)
        errors.push(`Light "${light.primitive}" is not a heated resistor primitive`);
    } else {
      const kind = light.fullPower === undefined ? 'diode' : 'resistor';
      if (lit?.kind !== kind) errors.push(`Light "${light.primitive}" is not a ${kind} primitive`);
    }
    if (typeof light.colour !== 'string' && def.settings[light.colour.setting]?.type !== 'enum')
      errors.push(`Light colour Setting "${light.colour.setting}" is not an enum Setting`);
  }
  if (def.tolerance) {
    const schema = def.settings[def.tolerance.setting];
    if (schema?.type !== 'number')
      errors.push(`Tolerance Setting "${def.tolerance.setting}" is not a number Setting`);
    if (!(def.tolerance.fraction > 0 && def.tolerance.fraction < 1))
      errors.push(`Tolerance ${def.tolerance.fraction} is not between 0 and 1`);
  }
  return errors;
}

export function validateBoardDefinition(def: BoardDefinition): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const id of [...def.holes, ...def.pads]) {
    if (ids.has(id)) errors.push(`Duplicate Hole/Pad id "${id}"`);
    ids.add(id);
  }
  const placed = new Set<string>();
  for (const position of [...def.layout.holes, ...def.layout.pads]) {
    if (!ids.has(position.id)) errors.push(`Layout places unknown Hole "${position.id}"`);
    placed.add(position.id);
  }
  for (const id of ids) if (!placed.has(id)) errors.push(`Hole "${id}" has no position`);
  def.connectionGroups.forEach((group, i) => {
    for (const hole of group)
      if (!ids.has(hole)) errors.push(`Connection group ${i} uses unknown Hole "${hole}"`);
  });
  // #280 Shields: each fitted Component's Pins sit in Holes of their own.
  const seated = new Set<string>();
  for (const fitted of def.fitted ?? [])
    for (const hole of Object.values(fitted.pins)) {
      if (!ids.has(hole)) errors.push(`Fitted "${fitted.key}" uses unknown Hole "${hole}"`);
      if (seated.has(hole)) errors.push(`Fitted "${fitted.key}" shares Hole "${hole}"`);
      seated.add(hole);
    }
  return errors;
}
