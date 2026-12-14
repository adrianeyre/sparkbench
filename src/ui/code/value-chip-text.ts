import type {
  PlacedChip,
  ValueChip,
  ValueChipLabel,
  ValueChipUnit,
  ValueChipValue,
} from '../../model/value-chips';
import { m } from '../../paraglide/messages.js';

/** Each chip label's words (literal keys, so only these messages are bundled). */
const LABELS: Readonly<Record<ValueChipLabel, () => string>> = {
  onTime: m['code.chips.label.onTime'],
  offTime: m['code.chips.label.offTime'],
  pause: m['code.chips.label.pause'],
  angle: m['code.chips.label.angle'],
  startAngle: m['code.chips.label.startAngle'],
  endAngle: m['code.chips.label.endAngle'],
  lightThreshold: m['code.chips.label.lightThreshold'],
  distance: m['code.chips.label.distance'],
  brightnessDivider: m['code.chips.label.brightnessDivider'],
  frequency: m['code.chips.label.frequency'],
  colour: m['code.chips.label.colour'],
  level: m['code.chips.label.level'],
  background: m['code.chips.label.background'],
  width: m['code.chips.label.width'],
  across: m['code.chips.label.across'],
  down: m['code.chips.label.down'],
};

const UNITS: Readonly<Record<ValueChipUnit, (args: { value: string }) => string>> = {
  milliseconds: m['code.chips.unit.milliseconds'],
  degrees: m['code.chips.unit.degrees'],
  centimetres: m['code.chips.unit.centimetres'],
  hertz: m['code.chips.unit.hertz'],
  pixels: m['code.chips.unit.pixels'],
};

/** What a chip is called, e.g. "Time on". */
export function chipLabel(chip: ValueChip): string {
  return LABELS[chip.label]();
}

/** A value in words, e.g. "500 milliseconds", "on" or "#ff8800". */
export function chipValueText(chip: ValueChip, value: ValueChipValue): string {
  if (chip.kind === 'number') {
    const text = String(value);
    return chip.unit ? UNITS[chip.unit]({ value: text }) : text;
  }
  if (chip.kind === 'boolean') return value ? m['code.chips.on']() : m['code.chips.off']();
  return String(value);
}

/** The chip's accessible name, e.g. "Time on, 500 milliseconds, value chip". */
export function chipName(placed: PlacedChip): string {
  return m['code.chips.name']({
    label: chipLabel(placed.chip),
    value: chipValueText(placed.chip, placed.value),
  });
}
