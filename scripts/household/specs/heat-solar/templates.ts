/**
 * Heat, solar and backup power Templates (#200, #201; ADR-0069): a heater and
 * its thermostat or time switch, a fridge, a solar panel, battery backup and
 * a generator, on the Mains supply (#192) and lamp holder (#193).
 */
import type { Settings, TemplateSpec } from '../../types';
import { bench, mains, part, type NetPart } from './parts';

interface NetTemplate extends Omit<TemplateSpec, 'circuit'> {
  readonly parts: readonly NetPart[];
}

const lamp = (live: string, neutral = 'neutral', id = 'lamp', settings?: Settings): NetPart =>
  part(id, 'lamp-holder', { live, neutral }, settings);
const heater = (live: string, settings?: Settings): NetPart =>
  part('heater', 'heating-element', { live, neutral: 'neutral' }, settings);
const stat = (to: string, settings: Settings): NetPart =>
  part('thermostat', 'thermostat', { '1': 'live', '2': to }, settings);

const SPECS: NetTemplate[] = [
  {
    id: 'thermostat-heater',
    title: 'Heater with a thermostat',
    summary: 'A thermostat switches a heating element on and off to keep it at 60 °C.',
    run: 'Press **Run** and select the heating element: its temperature climbs. Near 60 °C the thermostat clicks open, the element cools a little, and the thermostat clicks shut again. Change its **Set temperature** to move where it settles.',
    parts: [
      mains(),
      stat('live-heater', { setTemperature: 60, differential: 2 }),
      heater('live-heater', { power: 1000, maxTemperature: 100, warmUpTime: 20 }),
    ],
  },
  {
    id: 'pop-up-toaster',
    title: 'Pop-up toaster',
    summary: 'A cut-out thermostat switches the toaster off once, when the toast is done.',
    run: 'Press **Run** and select the heating element: it warms up. At 150 °C the cut-out opens and stays open, like a toaster popping up. Press **Run** again to make the next slice.',
    parts: [
      mains(),
      stat('live-heater', { setTemperature: 150, mode: 'cut-out' }),
      heater('live-heater', { power: 1000, maxTemperature: 250, warmUpTime: 20 }),
    ],
  },
  {
    id: 'immersion-timer',
    title: 'Immersion heater timer',
    summary: 'A time switch turns a hot water tank’s heater on and off at set times.',
    run: 'Press **Run**: the time switch closes 5 seconds in and the heater warms the water. At 65 seconds it opens and the water slowly cools. The clock starts at midnight; here seconds stand in for minutes.',
    parts: [
      mains(),
      part('timer', 'time-switch', { '1': 'live', '2': 'live-heater' }, { onTime: 5, offTime: 65 }),
      heater('live-heater', { power: 3000, maxTemperature: 80, warmUpTime: 30 }),
    ],
  },
  {
    id: 'fridge-thermostat',
    title: 'Fridge thermostat',
    summary: 'A fridge’s thermostat runs the cooling while the inside is warmer than 4 °C.',
    run: 'Press **Run**: the fridge is still warm, so the thermostat is closed and the lamp shows the cooling is running. Select the thermostat and slide its **Temperature** down to 3 °C: it opens and the cooling stops.',
    parts: [
      mains(),
      stat('live-cooling', { setTemperature: 4, differential: 2, mode: 'cooling' }),
      lamp('live-cooling', 'neutral', 'lamp', { power: 25 }),
    ],
  },
  {
    id: 'solar-roof',
    title: 'Solar panel on the roof',
    summary: 'A solar panel feeds an inverter, which makes mains AC for a lamp.',
    run: 'Press **Run**: in full sun the inverter starts and the lamp glows. Select the solar panel and slide its **Sunlight** down: the panel’s voltage drops, and when it is too low the inverter stops.',
    parts: [
      part('panel', 'solar-panel', { positive: 'dc-plus', negative: 'dc-minus' }),
      part('inverter', 'inverter', {
        dcPositive: 'dc-plus',
        dcNegative: 'dc-minus',
        live: 'live',
        neutral: 'neutral',
      }),
      lamp('live', 'neutral', 'lamp', { power: 100 }),
    ],
  },
  {
    id: 'power-cut-backup',
    title: 'Lights on in a power cut',
    summary: 'A battery backup unit and an inverter keep a lamp lit when the mains goes off.',
    run: 'Press **Run**: the mains charges the battery and the green charging light is on. Select the mains supply and untick **Switch on**: the charging light goes out, but the lamp stays lit from the battery.',
    parts: [
      mains(),
      part('backup', 'battery-backup', {
        live: 'live',
        neutral: 'neutral',
        positive: 'dc-plus',
        negative: 'dc-minus',
      }),
      part('inverter', 'inverter', {
        dcPositive: 'dc-plus',
        dcNegative: 'dc-minus',
        live: 'live-house',
        neutral: 'neutral-house',
      }),
      lamp('live-house', 'neutral-house'),
    ],
  },
  {
    id: 'generator-changeover',
    title: 'Generator changeover',
    summary: 'A changeover switch gives the house the mains or a generator, never both.',
    run: 'Press **Run**: the house lamp runs from the mains. Select the mains supply and untick **Switch on**, as in a power cut. Then select the changeover switch and set **Position** to **Generator**: the lamp runs from the generator.',
    parts: [
      mains(),
      part('generator', 'generator', { live: 'live-generator', neutral: 'neutral-generator' }),
      part('changeover', 'changeover-switch', {
        mainsLive: 'live',
        mainsNeutral: 'neutral',
        generatorLive: 'live-generator',
        generatorNeutral: 'neutral-generator',
        loadLive: 'live-house',
        loadNeutral: 'neutral-house',
      }),
      lamp('live-house', 'neutral-house'),
    ],
  },
];

export const HEAT_SOLAR_TEMPLATES: TemplateSpec[] = SPECS.map(({ parts, ...spec }) => ({
  ...spec,
  circuit: bench(parts),
}));
