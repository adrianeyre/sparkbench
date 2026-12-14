import { describe, expect, it } from 'vitest';
import {
  adKeypad,
  bcdThumbwheel,
  emergencyStop,
  footswitch,
  joystickModule,
  keypad4x4,
  pressureMat,
  rotaryEncoder,
  rotarySelectorSwitch,
  touchKeypad,
} from '../model';
import { GeometryCache } from './geometry/cache';
import { componentTemplate } from './geometry/components';
import {
  ENCODER_PX_PER_DETENT,
  STICK_TRAVEL_MM,
  applyInputVisuals,
  dragDetents,
  inputGesture,
  inputPose,
  latchStimulus,
  pressStimulus,
  SELECTOR_PX_PER_WAY,
  selectorBy,
  selectorDragWays,
  stepStimulus,
  stepWrapped,
  stickFromDrag,
  turnBy,
  wheelDetents,
} from './input-operate';

const turnSchema = rotaryEncoder.stimuli!.turn as Extract<
  NonNullable<typeof rotaryEncoder.stimuli>[string],
  { type: 'number' }
>;

describe('operating the input parts (#242)', () => {
  it('a press on a key, pad or button holds its boolean Stimulus', () => {
    expect(pressStimulus(keypad4x4, 'press:key5')).toBe('key5');
    expect(pressStimulus(keypad4x4, 'press:keyHash')).toBe('keyHash');
    expect(pressStimulus(touchKeypad, 'press:touch11')).toBe('touch11');
    expect(pressStimulus(adKeypad, 'press:button2')).toBe('button2');
    // Not a Stimulus of this part, or not a pressable part at all.
    expect(pressStimulus(adKeypad, 'press:button9')).toBeNull();
    expect(pressStimulus(keypad4x4, 'body')).toBeNull();
    expect(pressStimulus(joystickModule, 'press:stickX')).toBeNull();
  });

  it('the knob and the stick start their own gestures', () => {
    expect(inputGesture(rotaryEncoder, 'encoder-knob')).toBe('encoder');
    expect(inputGesture(joystickModule, 'stick')).toBe('joystick');
    expect(inputGesture(rotaryEncoder, 'stick')).toBeNull();
    expect(inputGesture(keypad4x4, 'encoder-knob')).toBeNull();
  });

  it('the encoder turns in whole clicks, within its range', () => {
    expect(dragDetents(ENCODER_PX_PER_DETENT * 3 + 2)).toBe(3);
    expect(dragDetents(-ENCODER_PX_PER_DETENT)).toBe(-1);
    expect(turnBy(turnSchema, 0, 3)).toBe(54);
    expect(turnBy(turnSchema, 36, -1)).toBe(18);
    expect(turnBy(turnSchema, 3600, 5)).toBe(3600);
    expect(turnBy(turnSchema, -3600, -1)).toBe(-3600);
    expect(wheelDetents(-100)).toBe(1);
    expect(wheelDetents(53)).toBe(-1);
    expect(wheelDetents(0)).toBe(0);
  });

  it('the stick follows a drag, right and away, clamped to full deflection', () => {
    expect(stickFromDrag(joystickModule, STICK_TRAVEL_MM / 2, 0)).toEqual({
      stickX: 50,
      stickY: 0,
    });
    expect(stickFromDrag(joystickModule, -100, -STICK_TRAVEL_MM / 4)).toEqual({
      stickX: -100,
      stickY: 25,
    });
  });

  it('draws held keys down, touched pads glowing, the knob turned and the stick tilted', () => {
    const cache = new GeometryCache();
    const keypad = componentTemplate(cache, keypad4x4).clone();
    applyInputVisuals(keypad, keypad4x4, { key5: true, keyA: true });
    expect(inputPose(keypad).held.sort()).toEqual(['key5', 'keyA']);
    applyInputVisuals(keypad, keypad4x4, {});
    expect(inputPose(keypad).held).toEqual([]);

    const touch = componentTemplate(cache, touchKeypad).clone();
    applyInputVisuals(touch, touchKeypad, { touch3: true });
    expect(inputPose(touch).held).toEqual(['touch3']);
    applyInputVisuals(touch, touchKeypad, {});
    expect(inputPose(touch).held).toEqual([]);

    const encoder = componentTemplate(cache, rotaryEncoder).clone();
    const knob = encoder.getObjectByName('encoder-knob')!;
    const y = knob.position.y;
    applyInputVisuals(encoder, rotaryEncoder, { turn: 90, pressed: true });
    expect(inputPose(encoder).turn).toBe(90);
    expect(knob.position.y).toBeLessThan(y);
    applyInputVisuals(encoder, rotaryEncoder, { turn: 90 });
    expect(knob.position.y).toBeCloseTo(y, 6);

    const joystick = componentTemplate(cache, joystickModule).clone();
    applyInputVisuals(joystick, joystickModule, { stickX: 100, stickY: 0 });
    expect(inputPose(joystick).stick!.z).toBeLessThan(0);
    applyInputVisuals(joystick, joystickModule, {});
    expect(inputPose(joystick).stick).toEqual({ x: 0, z: 0 });
  });
});

type NumberSchema = Extract<NonNullable<typeof rotaryEncoder.stimuli>[string], { type: 'number' }>;
const positionSchema = rotarySelectorSwitch.stimuli!.position as NumberSchema;
const digitSchema = bcdThumbwheel.stimuli!.digit as NumberSchema;

describe('operating the switch parts (#289)', () => {
  it('the selector knob starts its own gesture; nothing else does', () => {
    expect(inputGesture(rotarySelectorSwitch, 'selector-knob')).toBe('selector');
    expect(inputGesture(rotaryEncoder, 'selector-knob')).toBeNull();
    expect(inputGesture(rotarySelectorSwitch, 'encoder-knob')).toBeNull();
  });

  it('a click on the emergency stop flips its latched Stimulus', () => {
    expect(latchStimulus(emergencyStop, 'latch:stopped')).toBe('stopped');
    expect(latchStimulus(emergencyStop, 'press:stopped')).toBeNull();
    expect(latchStimulus(footswitch, 'latch:stopped')).toBeNull();
  });

  it('the mat and the pedal are held like buttons', () => {
    expect(pressStimulus(pressureMat, 'press:pressed')).toBe('pressed');
    expect(pressStimulus(footswitch, 'press:pressed')).toBe('pressed');
  });

  it('the thumbwheel buttons step its digit, wrapping 9 → 0 and 0 → 9', () => {
    expect(stepStimulus(bcdThumbwheel, 'step:digit:1')).toEqual({ name: 'digit', delta: 1 });
    expect(stepStimulus(bcdThumbwheel, 'step:digit:-1')).toEqual({ name: 'digit', delta: -1 });
    expect(stepStimulus(bcdThumbwheel, 'step:digit:0')).toBeNull();
    expect(stepStimulus(bcdThumbwheel, 'step:nope:1')).toBeNull();
    expect(stepWrapped(digitSchema, 9, 1)).toBe(0);
    expect(stepWrapped(digitSchema, 0, -1)).toBe(9);
    expect(stepWrapped(digitSchema, 4, 1)).toBe(5);
  });

  it('a click steps the selector round, wrapping 12 → 1; a drag stops at the ends', () => {
    expect(stepWrapped(positionSchema, 1, 1)).toBe(2);
    expect(stepWrapped(positionSchema, 12, 1)).toBe(1);
    expect(selectorDragWays(SELECTOR_PX_PER_WAY * 3 + 5)).toBe(3);
    expect(selectorDragWays(-SELECTOR_PX_PER_WAY)).toBe(-1);
    expect(selectorBy(positionSchema, 11, 4)).toBe(12);
    expect(selectorBy(positionSchema, 2, -5)).toBe(1);
    expect(selectorBy(positionSchema, 3, 2)).toBe(5);
  });
});
