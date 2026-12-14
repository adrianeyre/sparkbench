/**
 * Templates for the board modules (#175, #176): the 4-channel level shifter
 * and the L298N-style motor driver module.
 */
import type { TemplateSpec } from '../layout';
import { button, ledWithResistor, part, res } from './parts';

const topic = 'transistors';

export const LIBRARY_MODULES: TemplateSpec[] = [
  {
    id: 'level-shifter-both-ways',
    topic,
    title: 'Level shifter both ways',
    summary:
      'A level shifter joins a 5 V side and a 3.3 V side. One MOSFET in each channel passes a low signal either way, and 5 V never reaches the 3.3 V side.',
    run: 'Press **Run** and hold the left button: it pulls LV1 low on the 3.3 V side, and the red LED on HV1 lights on the 5 V side. Hold the right button instead: it pulls HV2 low, and the green LED on LV2 lights on the 3.3 V side. Select the level shifter to see each side resting at its own supply.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      part('regulator', 'regulator-3v3', { input: '+', ground: '-', output: 'lv' }),
      part('shifter', 'level-shifter', {
        hv: '+',
        gnd2: '-',
        gnd: '-',
        lv: 'lv',
        lv1: 'lv1',
        hv1: 'hv1',
        lv2: 'lv2',
        hv2: 'hv2',
      }),
      button('lv-button', 'lv1', '-'),
      ...ledWithResistor('hv-led', '+', 'hv1', 'red', 470),
      button('hv-button', 'hv2', '-'),
      ...ledWithResistor('lv-led', 'lv', 'lv2', 'green', 330),
    ],
  },
  {
    id: 'l298n-motor-driver',
    topic: 'motors-and-movement',
    title: 'L298N motor driver',
    summary:
      'An L298N-style module runs a DC motor forwards or backwards from 12 V, and makes its own 5 V for its inputs.',
    run: 'Press **Run** and hold the left button: IN1 goes high and the motor turns forwards. Hold the right button instead: IN2 goes high and it turns backwards. Select the motor to see it gets about 10 V of the 12 V, because the module loses about 2 V.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      part('driver', 'l298n-driver', {
        vs: '+',
        gnd: '-',
        v5: 'logic',
        in1: 'fwd',
        in2: 'rev',
        out1: 'm1',
        out2: 'm2',
      }),
      button('forward', 'logic', 'fwd'),
      res('fwd-pull-down', 'fwd', '-', 10000),
      button('backward', 'logic', 'rev'),
      res('rev-pull-down', 'rev', '-', 10000),
      part('motor', 'dc-motor', { positive: 'm1', negative: 'm2' }),
    ],
  },
];
