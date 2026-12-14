/**
 * Household wiring Missions: lamps, switching, plugs, sockets and the
 * consumer unit (#197), a doorbell and a self-filling tank (#198), and the
 * meter (#202). Household Steps have no Ghost hints (they are for the
 * breadboard), so each Step has a written tip instead.
 */
import { current, MINUS, PLUS, pin, sameNet } from '../../missions/types';
import type { MissionSpec } from '../types';
import {
  corridor,
  doorbell,
  lne,
  LNE,
  mains,
  metered,
  OUTLET,
  part,
  PLUG_PINS,
  plugged,
  stairs,
  switchedLamp,
  tank,
} from './parts';

const RUN = { run: 0.3 } as const;
const earthPin = pin('mains-supply', 'E');

export const MISSIONS: MissionSpec[] = [
  // ---------------------------------------------------------------- #197
  {
    id: 'light-a-mains-lamp',
    issue: 197,
    title: 'Light a mains lamp',
    summary: 'Wire a lamp and a wall switch to the Mains supply, then switch it on.',
    complete:
      'The lamp is lit, and the switch is in the live wire. When the switch is off, the lamp is dead and safe to touch.',
    circuit: switchedLamp(),
    steps: [
      {
        id: 'wire-the-live',
        text: 'Wire the brown live from the supply’s L terminal to the switch’s COM. Then wire the switch’s L1 to the lamp’s L.',
        tip: 'Drag a Wire from one terminal to another. The live goes through the switch on its way to the lamp.',
        wires: [
          ['mains.L', 'switch.COM'],
          ['switch.L1', 'lamp.L'],
        ],
        check: [
          sameNet('live-to-switch', PLUS, pin('one-way-switch', 'COM')),
          sameNet('switch-to-lamp', pin('one-way-switch', 'L1'), pin('lamp-holder', 'L')),
        ],
      },
      {
        id: 'wire-the-neutral',
        text: 'Now wire the blue neutral from the lamp’s N terminal back to the supply’s N.',
        tip: 'The neutral goes straight from the lamp to the supply. It does not go through the switch.',
        wires: [['lamp.N', 'mains.N']],
        check: [sameNet('neutral-to-lamp', pin('lamp-holder', 'N'), MINUS)],
      },
      {
        id: 'switch-it-on',
        text: 'Press **Run**, then select the switch and turn it on. The lamp lights.',
        tip: 'Press Run first. Then click the switch on the Bench to turn it on.',
        play: [{ stimulus: ['switch', 'on', true] }, RUN],
        check: [current('lamp-dark', 'lamp-holder', { min: 0.2 })],
      },
    ],
    hints: {
      'live-to-switch': 'The supply’s L terminal must be wired to the switch’s COM terminal.',
      'switch-to-lamp': 'Wire the switch’s L1 terminal to the lamp’s L terminal.',
      'neutral-to-lamp': 'The lamp’s N terminal must go back to the supply’s N terminal.',
      'lamp-dark': 'The lamp isn’t lit. Is the Circuit running, and is the switch on?',
    },
    deeper: {
      'single-pole':
        'A switch in the neutral would turn the lamp off too, but leave it joined to the live. Anyone changing the bulb could get a shock, so wall switches always break the live. Sparkbench shows a Diagnosis if you put one in the neutral.',
    },
  },
  {
    id: 'stairs-switching',
    issue: 197,
    title: 'Stairs switching',
    summary:
      'Join two two-way switches with strappers, so either one turns the stairs light on or off.',
    complete:
      'Either switch now changes the lamp, whatever the other one is doing. That is two-way switching, as on most stairs.',
    circuit: stairs(),
    steps: [
      {
        id: 'add-the-strappers',
        text: 'Join the two switches with two strappers: L1 to L1, and L2 to L2.',
        tip: 'Drag a Wire from the top switch’s L1 to the bottom switch’s L1. Then do the same for L2.',
        wires: [
          ['top.L1', 'bottom.L1'],
          ['top.L2', 'bottom.L2'],
        ],
        check: [
          {
            type: 'series',
            reason: 'strappers',
            parts: [{ kind: 'two-way-switch' }, { kind: 'two-way-switch' }],
            from: PLUS,
            to: pin('lamp-holder', 'L'),
          },
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. Both switches pick the same strapper, so the lamp lights.',
        tip: 'Press Run and keep it running for the next Steps.',
        play: [RUN],
        check: [current('lamp-dark', 'lamp-holder', { min: 0.2 })],
      },
      {
        id: 'flip-the-top',
        text: 'Select the top switch and flip it. The lamp goes out.',
        tip: 'Click the top switch on the Bench to flip it. Keep the Circuit running.',
        play: [{ stimulus: ['top', 'on', true] }, RUN],
        check: [current('lamp-still-lit', 'lamp-holder', { max: 0.01 })],
      },
      {
        id: 'flip-the-bottom',
        text: 'Now flip the bottom switch. The lamp lights again.',
        tip: 'Click the bottom switch on the Bench to flip it.',
        play: [{ stimulus: ['bottom', 'on', true] }, RUN],
        check: [current('lamp-dark-again', 'lamp-holder', { min: 0.2 })],
      },
    ],
    hints: {
      strappers:
        'The live must pass through both switches on its way to the lamp. Wire L1 to L1 and L2 to L2.',
      'lamp-dark': 'The lamp isn’t lit. Press Run, and check both strappers.',
      'lamp-still-lit': 'The lamp is still lit. Flip the top switch.',
      'lamp-dark-again':
        'The lamp is still dark. Flip the bottom switch. If that does not light it, check the L2 strapper.',
    },
    deeper: {
      'conversion-wiring':
        'In real homes the strappers often run in a three-core cable with brown, black and grey wires, all sleeved brown at the ends to show they can be live. Two-way switches also work as plain one-way switches if you use only COM and L1.',
    },
  },
  {
    id: 'wire-a-plug',
    issue: 197,
    title: 'Wire a plug',
    summary: 'Wire a kettle’s flex to a plug, put the plug in the socket and boil the kettle.',
    complete:
      'Brown to live, blue to neutral, green and yellow to earth. The fuse is in the live, and the kettle’s metal case is earthed.',
    circuit: plugged(),
    steps: [
      {
        id: 'live-and-neutral',
        text: 'Wire the plug’s L terminal to the kettle’s L, and the plug’s N to the kettle’s N.',
        tip: 'Use the plug’s terminals at the back, not its pins. Brown is live, blue is neutral.',
        wires: [
          ['plug.L', 'kettle.L'],
          ['plug.N', 'kettle.N'],
        ],
        check: [
          sameNet('live-to-kettle', pin('plug', 'L'), pin('appliance', 'L')),
          sameNet('neutral-to-kettle', pin('plug', 'N'), pin('appliance', 'N')),
        ],
      },
      {
        id: 'earth',
        text: 'Wire the plug’s E terminal to the kettle’s E. This earths its metal case.',
        tip: 'The earth is the green and yellow wire.',
        wires: [['plug.E', 'kettle.E']],
        check: [sameNet('earth-to-kettle', pin('plug', 'E'), pin('appliance', 'E'))],
      },
      {
        id: 'plug-it-in',
        text: 'Put the plug in the socket: wire each of its three pins to the matching socket outlet.',
        tip: 'Wire the socket’s outlet L to the plug’s live pin, outlet N to the neutral pin and outlet E to the earth pin.',
        wires: [
          ['socket.outL', 'plug.pinL'],
          ['socket.outN', 'plug.pinN'],
          ['socket.outE', 'plug.pinE'],
        ],
        check: [
          sameNet('plug-live', pin('plug', 'pinL'), PLUS),
          sameNet('plug-neutral', pin('plug', 'pinN'), MINUS),
          sameNet('plug-earth', pin('plug', 'pinE'), earthPin),
        ],
      },
      {
        id: 'boil',
        text: 'Press **Run**. The kettle draws about 8.6 A through the plug’s 13 A fuse.',
        tip: 'Press Run and watch the kettle.',
        play: [RUN],
        check: [current('kettle-off', 'appliance', { min: 8, max: 9.5 })],
      },
    ],
    hints: {
      'live-to-kettle': 'Wire the plug’s L terminal to the kettle’s L terminal.',
      'neutral-to-kettle': 'Wire the plug’s N terminal to the kettle’s N terminal.',
      'earth-to-kettle': 'Wire the plug’s E terminal to the kettle’s E terminal.',
      'plug-live': 'The plug’s live pin must go into the socket’s live outlet.',
      'plug-neutral': 'The plug’s neutral pin must go into the socket’s neutral outlet.',
      'plug-earth': 'The plug’s earth pin must go into the socket’s earth outlet.',
      'kettle-off': 'The kettle isn’t drawing its current. Is the Circuit running?',
    },
    deeper: {
      'cord-grip':
        'A real plug also has a cord grip that clamps the cable’s outer sheath, so a tug on the cable pulls on the grip and not on the terminals. The earth wire is left a little longer than the others, so it is the last to pull out.',
    },
  },
  {
    id: 'add-a-socket',
    issue: 197,
    title: 'Add a socket',
    summary: 'Wire a new socket to circuit 2 of the consumer unit, then plug a heater into it.',
    complete:
      'The new socket has live, neutral and earth from its own MCB, and the heater works from it.',
    circuit: {
      parts: [
        mains(),
        part('consumer-unit', 'consumer-unit'),
        part('socket', 'socket'),
        part('plug', 'plug', { fuse: 13 }),
        part('heater', 'appliance', { power: 2000, kind: 'heater' }),
      ],
      rows: [
        ['mains', 'consumer-unit', 'socket'],
        ['plug', 'heater'],
      ],
      wires: [
        ...lne('mains', LNE, 'consumer-unit', LNE),
        ...lne('plug', LNE, 'heater', LNE),
        ...lne('consumer-unit', ['L2', 'N2', 'E2'], 'socket', LNE),
        ...lne('socket', OUTLET, 'plug', PLUG_PINS),
      ],
    },
    steps: [
      {
        id: 'wire-the-socket',
        text: 'Wire circuit 2 of the consumer unit to the socket: L2 to L, N2 to N and E2 to E.',
        tip: 'Use the socket’s terminals at the back. Circuit 2 is the middle group of three at the consumer unit.',
        wires: lne('consumer-unit', ['L2', 'N2', 'E2'], 'socket', LNE),
        check: [
          sameNet('socket-live', pin('consumer-unit', 'L2'), pin('socket', 'L')),
          sameNet('socket-neutral', pin('consumer-unit', 'N2'), pin('socket', 'N')),
          sameNet('socket-earth', pin('consumer-unit', 'E2'), pin('socket', 'E')),
        ],
      },
      {
        id: 'plug-in',
        text: 'Plug the heater in: wire the plug’s three pins to the socket’s three outlets.',
        tip: 'Outlet L to the live pin, outlet N to the neutral pin, outlet E to the earth pin.',
        wires: lne('socket', OUTLET, 'plug', PLUG_PINS),
        check: [
          sameNet('plug-live', pin('socket', 'outL'), pin('plug', 'pinL')),
          sameNet('plug-neutral', pin('socket', 'outN'), pin('plug', 'pinN')),
          sameNet('plug-earth', pin('socket', 'outE'), pin('plug', 'pinE')),
        ],
      },
      {
        id: 'switch-on',
        text: 'Press **Run**. The 2 kW heater draws about 8.6 A from the new socket.',
        tip: 'Press Run and watch the heater.',
        play: [RUN],
        check: [current('heater-off', 'appliance', { min: 8, max: 9.5 })],
      },
    ],
    hints: {
      'socket-live': 'Wire the consumer unit’s L2 to the socket’s L terminal.',
      'socket-neutral': 'Wire the consumer unit’s N2 to the socket’s N terminal.',
      'socket-earth': 'Wire the consumer unit’s E2 to the socket’s E terminal.',
      'plug-live': 'Wire the socket’s live outlet to the plug’s live pin.',
      'plug-neutral': 'Wire the socket’s neutral outlet to the plug’s neutral pin.',
      'plug-earth': 'Wire the socket’s earth outlet to the plug’s earth pin.',
      'heater-off':
        'The heater isn’t drawing its current. Is the Circuit running, and is everything wired?',
    },
    deeper: {
      'spurs-and-rings':
        'Real socket circuits are often a ring: the cable leaves the consumer unit, loops through every socket and comes back, so current can reach each socket two ways. A single socket wired off the ring is a spur.',
    },
  },
  {
    id: 'a-lit-corridor',
    issue: 197,
    title: 'A lit corridor',
    summary:
      'Add an intermediate switch between two two-way switches, so the corridor light works from three places.',
    complete:
      'Each of the three switches now changes the lamp. The lamp is lit whenever an odd number of switches are flipped.',
    circuit: corridor(),
    steps: [
      {
        id: 'first-strappers',
        text: 'Join the first two-way switch to the intermediate switch: L1 to A1, and L2 to A2.',
        tip: 'The first switch is the one whose COM is wired to the supply’s live.',
        wires: [
          ['first.L1', 'middle.A1'],
          ['first.L2', 'middle.A2'],
        ],
        check: [
          sameNet(
            'first-strapper-1',
            pin('two-way-switch', 'L1'),
            pin('intermediate-switch', 'A1'),
          ),
          sameNet(
            'first-strapper-2',
            pin('two-way-switch', 'L2'),
            pin('intermediate-switch', 'A2'),
          ),
        ],
      },
      {
        id: 'last-strappers',
        text: 'Now join the intermediate switch to the last two-way switch: B1 to L2, and B2 to L1.',
        tip: 'The last switch is the one whose COM is wired to the lamp.',
        wires: [
          ['middle.B1', 'last.L2'],
          ['middle.B2', 'last.L1'],
        ],
        check: [
          sameNet('last-strapper-1', pin('intermediate-switch', 'B1'), pin('two-way-switch', 'L2')),
          sameNet('last-strapper-2', pin('intermediate-switch', 'B2'), pin('two-way-switch', 'L1')),
        ],
      },
      {
        id: 'flip-the-middle',
        text: 'Press **Run**, then flip the intermediate switch. The lamp lights.',
        tip: 'Press Run, then click the intermediate switch in the middle of the corridor.',
        play: [{ stimulus: ['middle', 'on', true] }, RUN],
        check: [current('lamp-dark', 'lamp-holder', { min: 0.2 })],
      },
      {
        id: 'flip-the-first',
        text: 'Flip the first two-way switch. The lamp goes out.',
        tip: 'Click the first switch. Keep the Circuit running.',
        play: [{ stimulus: ['first', 'on', true] }, RUN],
        check: [current('lamp-still-lit', 'lamp-holder', { max: 0.01 })],
      },
    ],
    hints: {
      'first-strapper-1': 'Wire the first switch’s L1 to the intermediate switch’s A1.',
      'first-strapper-2': 'Wire the first switch’s L2 to the intermediate switch’s A2.',
      'last-strapper-1': 'Wire the intermediate switch’s B1 to the last switch’s L2.',
      'last-strapper-2': 'Wire the intermediate switch’s B2 to the last switch’s L1.',
      'lamp-dark':
        'The lamp isn’t lit. Press Run, flip the intermediate switch, and check the strappers.',
      'lamp-still-lit': 'The lamp is still lit. Flip the first two-way switch.',
    },
    deeper: {
      'more-switches':
        'You can put as many intermediate switches as you like along the strappers. Each one either passes the two strappers straight through or crosses them over, so each flip changes which strapper carries the live.',
    },
  },
  {
    id: 'wire-a-consumer-unit',
    issue: 197,
    title: 'Wire a consumer unit',
    summary:
      'Feed a consumer unit from the supply, then wire a lighting circuit and a cooker circuit from it.',
    complete:
      'The lamp has its own 6 A MCB and the cooker its own 32 A MCB, both behind the RCD. A fault on one trips only that circuit.',
    circuit: {
      parts: [
        mains(),
        part('consumer-unit', 'consumer-unit'),
        part('lamp', 'lamp-holder', { wattage: 60 }),
        part('cooker', 'appliance', { power: 3000, kind: 'heater' }),
      ],
      wires: [
        ...lne('mains', LNE, 'consumer-unit', LNE),
        ['consumer-unit.L1', 'lamp.L'],
        ['consumer-unit.N1', 'lamp.N'],
        ...lne('consumer-unit', ['L3', 'N3', 'E3'], 'cooker', LNE),
      ],
    },
    steps: [
      {
        id: 'feed-the-unit',
        text: 'Wire the supply’s L, N and E to the consumer unit’s L, N and E.',
        tip: 'The supply terminals are the three on the consumer unit’s front row.',
        wires: lne('mains', LNE, 'consumer-unit', LNE),
        check: [
          sameNet('unit-live', pin('consumer-unit', 'L'), PLUS),
          sameNet('unit-neutral', pin('consumer-unit', 'N'), MINUS),
          sameNet('unit-earth', pin('consumer-unit', 'E'), earthPin),
        ],
      },
      {
        id: 'lighting-circuit',
        text: 'Wire circuit 1 to the lamp: L1 to the lamp’s L, and N1 to its N.',
        tip: 'Circuit 1 has the 6 A MCB, the right size for lights.',
        wires: [
          ['consumer-unit.L1', 'lamp.L'],
          ['consumer-unit.N1', 'lamp.N'],
        ],
        check: [
          sameNet('lamp-live', pin('consumer-unit', 'L1'), pin('lamp-holder', 'L')),
          sameNet('lamp-neutral', pin('consumer-unit', 'N1'), pin('lamp-holder', 'N')),
        ],
      },
      {
        id: 'cooker-circuit',
        text: 'Wire circuit 3 to the cooker: L3 to L, N3 to N and E3 to E.',
        tip: 'Circuit 3 has the 32 A MCB, big enough for a cooker.',
        wires: lne('consumer-unit', ['L3', 'N3', 'E3'], 'cooker', LNE),
        check: [
          sameNet('cooker-live', pin('consumer-unit', 'L3'), pin('appliance', 'L')),
          sameNet('cooker-neutral', pin('consumer-unit', 'N3'), pin('appliance', 'N')),
          sameNet('cooker-earth', pin('consumer-unit', 'E3'), pin('appliance', 'E')),
        ],
      },
      {
        id: 'power-up',
        text: 'Press **Run**. The lamp lights and the cooker heats up.',
        tip: 'Press Run and watch both circuits.',
        play: [RUN],
        check: [
          current('lamp-dark', 'lamp-holder', { min: 0.2 }),
          current('cooker-cold', 'appliance', { min: 12 }),
        ],
      },
    ],
    hints: {
      'unit-live': 'Wire the supply’s L to the consumer unit’s L.',
      'unit-neutral': 'Wire the supply’s N to the consumer unit’s N.',
      'unit-earth': 'Wire the supply’s E to the consumer unit’s E.',
      'lamp-live': 'Wire the consumer unit’s L1 to the lamp’s L.',
      'lamp-neutral': 'Wire the consumer unit’s N1 to the lamp’s N.',
      'cooker-live': 'Wire the consumer unit’s L3 to the cooker’s L.',
      'cooker-neutral': 'Wire the consumer unit’s N3 to the cooker’s N.',
      'cooker-earth': 'Wire the consumer unit’s E3 to the cooker’s E.',
      'lamp-dark': 'The lamp isn’t lit. Is the Circuit running?',
      'cooker-cold': 'The cooker isn’t drawing its current. Check circuit 3’s wiring.',
    },
    deeper: {
      'main-switch':
        'The consumer unit’s main switch cuts both live and neutral to every circuit at once. Each MCB is sized for its cable: thin lighting cable on 6 A, thicker socket cable on 16 to 32 A, and a heavy cooker cable on 32 A or more.',
    },
  },
  // ---------------------------------------------------------------- #198
  {
    id: 'build-a-doorbell',
    issue: 198,
    title: 'Build a doorbell',
    summary: 'Wire a transformer, a bell push and an electromagnet into a 12 V doorbell.',
    complete:
      'The bell push and the coil are on a safe 12 V. Press the button and the electromagnet pulls its striker against the bell.',
    circuit: doorbell(),
    steps: [
      {
        id: 'wire-the-primary',
        text: 'Wire the transformer’s primary to the mains: the supply’s L to P1, and N to P2.',
        tip: 'The primary terminals are P1 and P2, on the transformer’s front row.',
        wires: [
          ['mains.L', 'transformer.P1'],
          ['mains.N', 'transformer.P2'],
        ],
        check: [
          sameNet('primary-live', pin('transformer', 'P1'), PLUS),
          sameNet('primary-neutral', pin('transformer', 'P2'), MINUS),
        ],
      },
      {
        id: 'wire-the-bell',
        text: 'Wire the 12 V side round the bell: S1 to the push button, the button’s other side to the coil’s A, and the coil’s B back to S2.',
        tip: 'The push button sits on the breadboard. Wire to a Hole in the same column as each of its legs.',
        wires: [
          ['transformer.S1', 'bb:a30'],
          ['bb:a32', 'bell.A'],
          ['bell.B', 'transformer.S2'],
        ],
        check: [
          sameNet('secondary-to-button', pin('transformer', 'S1'), pin('push-button', '1')),
          sameNet('button-to-coil', pin('push-button', '2'), pin('electromagnet', 'A')),
          sameNet('coil-to-secondary', pin('electromagnet', 'B'), pin('transformer', 'S2')),
        ],
      },
      {
        id: 'ring',
        text: 'Press **Run**, then hold the push button. Current flows through the coil and the striker pulls in.',
        tip: 'Press Run, then select the push button and hold Press and hold.',
        play: [{ stimulus: ['button', 'pressed', true] }, RUN],
        check: [current('bell-silent', 'electromagnet', { min: 0.3 })],
      },
    ],
    hints: {
      'primary-live': 'Wire the supply’s L to the transformer’s P1.',
      'primary-neutral': 'Wire the supply’s N to the transformer’s P2.',
      'secondary-to-button': 'Wire the transformer’s S1 to one side of the push button.',
      'button-to-coil': 'Wire the push button’s other side to the electromagnet’s A.',
      'coil-to-secondary': 'Wire the electromagnet’s B back to the transformer’s S2.',
      'bell-silent':
        'Not enough current reaches the coil. Is the Circuit running, and is the button held?',
    },
    deeper: {
      'bell-transformers':
        'Real bell transformers give 8 to 12 V and are built so the low-voltage side can never touch the mains side. That is why the bell push outside the door is safe to wire with thin cable.',
    },
  },
  {
    id: 'fill-a-tank',
    issue: 198,
    title: 'Fill a tank',
    summary: 'Wire a pump through a float switch, so it fills a tank and stops by itself.',
    complete:
      'The pump runs while the water is low and stops when the tank is nearly full. Nobody has to watch it.',
    circuit: tank(),
    steps: [
      {
        id: 'wire-the-pump',
        text: 'Wire the supply’s L to the float switch’s COM, the float switch’s NC to the pump’s L, and the pump’s N back to the supply’s N.',
        tip: 'The float switch goes in the live wire, just like a wall switch.',
        wires: [
          ['mains.L', 'float.COM'],
          ['float.NC', 'pump.L'],
          ['pump.N', 'mains.N'],
        ],
        check: [
          sameNet('live-to-float', PLUS, pin('float-switch', 'COM')),
          sameNet('float-to-pump', pin('float-switch', 'NC'), pin('fan-motor', 'L')),
          sameNet('pump-neutral', pin('fan-motor', 'N'), MINUS),
        ],
      },
      {
        id: 'start-filling',
        text: 'Press **Run**. The water is low, so the float switch is closed and the pump runs.',
        tip: 'Press Run and keep it running.',
        play: [RUN],
        check: [current('pump-stopped', 'fan-motor', { min: 0.5 })],
      },
      {
        id: 'tank-full',
        text: 'Select the float switch and raise the water level to 90%. The pump stops.',
        tip: 'Change the float switch’s water level while the Circuit runs.',
        play: [{ stimulus: ['float', 'level', 90] }, RUN],
        check: [current('pump-still-running', 'fan-motor', { max: 0.01 })],
      },
    ],
    hints: {
      'live-to-float': 'Wire the supply’s L to the float switch’s COM.',
      'float-to-pump': 'Wire the float switch’s NC to the pump’s L.',
      'pump-neutral': 'Wire the pump’s N back to the supply’s N.',
      'pump-stopped': 'The pump isn’t running. Is the Circuit running, and is the water level low?',
      'pump-still-running': 'The pump is still running. Raise the water level above 80%.',
    },
    deeper: {
      'two-levels':
        'The float switch opens above 80% and only closes again at 20%. Without that gap, ripples on the water would switch the pump on and off many times a second.',
    },
  },
  // ---------------------------------------------------------------- #202
  {
    id: 'read-the-meter',
    issue: 202,
    title: 'Read the meter',
    summary:
      'Wire an electricity meter between the supply and a heater, then watch it count the units.',
    complete:
      'All the heater’s current goes through the meter, which counts the energy in kWh. Double the power and it counts twice as fast.',
    circuit: metered(),
    steps: [
      {
        id: 'meter-in',
        text: 'Wire the supply’s L to the meter’s live in, and the supply’s N to its neutral in.',
        tip: 'The meter’s in terminals come first, on the supply side.',
        wires: [
          ['mains.L', 'meter.Lin'],
          ['mains.N', 'meter.Nin'],
        ],
        check: [
          sameNet('meter-live-in', pin('electricity-meter', 'Lin'), PLUS),
          sameNet('meter-neutral-in', pin('electricity-meter', 'Nin'), MINUS),
        ],
      },
      {
        id: 'heater-out',
        text: 'Wire the meter’s live out to the heater’s L and its neutral out to the heater’s N. Then earth the heater to the supply’s E.',
        tip: 'The out terminals are on the house side of the meter.',
        wires: [
          ['meter.Lout', 'heater.L'],
          ['meter.Nout', 'heater.N'],
          ['heater.E', 'mains.E'],
        ],
        check: [
          sameNet('heater-live', pin('electricity-meter', 'Lout'), pin('appliance', 'L')),
          sameNet('heater-neutral', pin('electricity-meter', 'Nout'), pin('appliance', 'N')),
          sameNet('heater-earth', pin('appliance', 'E'), earthPin),
        ],
      },
      {
        id: 'count',
        text: 'Press **Run**. About 4.3 A flows through the meter, and it starts to count.',
        tip: 'Press Run and watch the meter’s reading.',
        play: [RUN],
        check: [current('meter-still', 'electricity-meter', { min: 4 })],
      },
      {
        id: 'double-it',
        text: 'Select the heater and set its power to 2000 W. Twice the current flows, and the meter counts twice as fast.',
        tip: 'Change the heater’s power Setting while the Circuit runs.',
        play: [{ set: ['heater', 'power', 2000] }, RUN],
        check: [current('meter-not-doubled', 'electricity-meter', { min: 8 })],
      },
    ],
    hints: {
      'meter-live-in': 'Wire the supply’s L to the meter’s live in.',
      'meter-neutral-in': 'Wire the supply’s N to the meter’s neutral in.',
      'heater-live': 'Wire the meter’s live out to the heater’s L.',
      'heater-neutral': 'Wire the meter’s neutral out to the heater’s N.',
      'heater-earth': 'Wire the heater’s E to the supply’s E.',
      'meter-still': 'No current goes through the meter yet. Is the Circuit running?',
      'meter-not-doubled': 'The current hasn’t doubled. Set the heater’s power to 2000 W.',
    },
    deeper: {
      'smart-meters':
        'A smart meter does the same sum, multiplying voltage by current many times a second and adding it up, then sends the reading to the supplier. Some show the cost so far, using the price per unit.',
    },
  },
];
