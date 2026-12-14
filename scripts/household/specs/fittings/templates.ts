/**
 * Templates for more household fittings (#291): interlinked smoke alarms, a
 * fused spur, a USB wall socket, a ceiling rose, a contactor, an immersion
 * heater, a shaver socket, and the lamp holder's four bulb types.
 */
import type { TemplateSpec } from '../../types';
import { bench, lamp, mains } from './parts';
import {
  contactorHeater,
  immersion,
  roseLamp,
  shaverLamp,
  smokeAlarms,
  spur,
  usbLed,
} from './parts';

export const FITTING_TEMPLATES: TemplateSpec[] = [
  {
    id: 'interlinked-smoke-alarms',
    title: 'Interlinked smoke alarms',
    summary:
      'Two mains smoke alarms with their IC terminals joined. When one senses smoke, both sound.',
    run: 'Press **Run**: both green lights show the alarms have mains. Select the hall alarm and tick **Smoke**: it sounds, and so does the landing alarm. Untick it and both go quiet. Hold **Test button** on either one to try them.',
    circuit: smokeAlarms(),
    expect: [
      {
        play: [{ run: 0.2 }, { stimulus: ['hall', 'smoke', true] }, { run: 0.2 }],
        current: ['landing/alarmLed', 0.005, 0.03],
      },
      {
        play: [
          { run: 0.2 },
          { stimulus: ['hall', 'smoke', true] },
          { run: 0.2 },
          { stimulus: ['hall', 'smoke', false] },
          { run: 0.2 },
        ],
        current: ['landing/alarmLed', 0, 0.0005],
      },
    ],
  },
  {
    id: 'fused-spur-towel-rail',
    title: 'Towel rail on a fused spur',
    summary: 'A fused spur feeds a towel rail through its own 3 A fuse, with a switch and a neon.',
    run: 'Press **Run**: the neon glows and the towel rail warms. Select the spur and untick **Switch on**: the neon and the rail go off. Set the rail’s **Power** to 2000 W and switch on again: the 3 A fuse blows.',
    circuit: spur(3, 500),
    expect: [{ play: [{ run: 0.3 }], current: ['rail/element', 2, 2.4] }],
  },
  {
    id: 'usb-socket-led',
    title: 'USB wall socket',
    summary:
      'A socket with USB ports: a small supply inside gives the ports 5 V, here lighting an LED.',
    run: 'Press **Run**: the LED on the breadboard lights from the socket’s 5 V port. That 5 V is isolated from the mains, which is why the port is safe to touch.',
    circuit: usbLed(),
    expect: [{ play: [{ run: 0.5 }], current: ['led/d', 0.008, 0.02] }],
  },
  {
    id: 'ceiling-rose-lamp',
    title: 'Ceiling rose and switch',
    summary:
      'A loop-in ceiling rose: the live loops down to the switch and back as the switched live, then down to the lamp.',
    run: 'Press **Run**, then click the switch on: the lamp lights. Follow the Wires: the switch only ever breaks the live.',
    circuit: roseLamp(),
    expect: [
      {
        play: [{ stimulus: ['switch', 'on', true] }, { run: 0.3 }],
        current: ['lamp/filament', 0.2, 0.3],
      },
    ],
  },
  {
    id: 'contactor-heater',
    title: 'Contactor switches a heater',
    summary:
      'A small switch works a contactor’s coil, and the contactor switches a big 3 kW heater.',
    run: 'Press **Run**, then click the switch on: the coil pulls in with a clunk, and the heater comes on. Only a few milliamps go through the small switch; the heater’s 13 A goes through the contactor.',
    circuit: contactorHeater(),
    expect: [
      {
        play: [{ stimulus: ['switch', 'on', true] }, { run: 0.5 }],
        current: ['heater/element', 12, 14],
      },
    ],
  },
  {
    id: 'immersion-heater-tank',
    title: 'Immersion heater',
    summary:
      'A hot water tank’s immersion heater, with a thermostat that holds the water at 60 °C.',
    run: 'Press **Run** and select the immersion heater: the water warms, then the thermostat clicks off and on to hold it near 60 °C. Change its **Set temperature** to move where it settles.',
    circuit: immersion(),
    probe(p) {
      p.at(30);
      const t = p.temperature('immersion');
      p.expect(t > 55 && t < 65, `the water should settle near 60 °C, not ${t.toFixed(1)} °C`);
    },
  },
  {
    id: 'shaver-socket-mirror',
    title: 'Shaver socket mirror light',
    summary:
      'A shaver socket’s isolated outlet lights an LED mirror lamp. Its pins are not tied to earth.',
    run: 'Press **Run**: the mirror lamp lights. Select the lamp and set its **Bulb** to incandescent: it draws far more than the socket’s 20 W, so the cut-out opens. Set it back to LED and hold the socket’s **Reset**.',
    circuit: shaverLamp(),
    probe(p) {
      p.at(0.5);
      p.expect(p.brightness('mirror') > 0.5, 'the mirror lamp should be lit');
    },
  },
  {
    id: 'bulb-types',
    title: 'Four kinds of bulb',
    summary:
      'Filament, halogen, CFL and LED bulbs side by side, all sold as 60 W. They do not behave the same.',
    run: 'Press **Run**. The filament and halogen bulbs light at once. The CFL starts dim and takes a while to warm up. The LED is bright at once. Select each lamp to see how much power it really takes.',
    circuit: bench([
      mains(),
      lamp('filament', 'live', 'neutral', { power: 60, bulb: 'incandescent' }),
      lamp('halogen', 'live', 'neutral', { power: 60, bulb: 'halogen' }),
      lamp('cfl', 'live', 'neutral', { power: 60, bulb: 'cfl' }),
      lamp('led', 'live', 'neutral', { power: 60, bulb: 'led' }),
    ]),
    probe(p) {
      p.at(0.5);
      p.expect(p.brightness('filament') > 0.9, 'the filament bulb should be fully lit');
      p.expect(p.brightness('led') > 0.9, 'the LED should be bright at once');
      p.expect(p.brightness('cfl') < 0.8, 'the CFL should still be warming up');
    },
  },
];
