/**
 * Heat, solar and backup power Lessons (#200, #201; ADR-0069): how a
 * thermostat works, the toaster that pops up, hot water by morning, an
 * incubator at 37 °C, how a fridge moves heat, a solar lamp, panels on a
 * roof, lights in a power cut and a generator for the house. The generator
 * puts the safety note at the start of every overview.
 */
import type { LessonSpec, Probe, Settings } from '../../types';
import { bench, mains, part, type NetPart } from './parts';

interface NetLesson extends Omit<LessonSpec, 'circuit'> {
  readonly parts: readonly NetPart[];
}

const lamp = (live: string, neutral = 'neutral', id = 'lamp', power = 60): NetPart =>
  part(id, 'lamp-holder', { live, neutral }, { power });
const heater = (settings: Settings): NetPart =>
  part('heater', 'heating-element', { live: 'live-heater', neutral: 'neutral' }, settings);
const thermostat = (to: string, settings: Settings): NetPart =>
  part('thermostat', 'thermostat', { '1': 'live', '2': to }, settings);

const temperature = (p: Probe, id = 'heater') => p.temperature(id);
const glow = (p: Probe, id = 'lamp') => p.brightness(id);

const SPECS: NetLesson[] = [
  {
    id: 'how-a-thermostat-works',
    issue: 200,
    related: ['missions/thermostat-heater-build', 'quizzes/heat-and-thermostat-faults'],
    parts: [
      mains(),
      thermostat('live-heater', { setTemperature: 60, differential: 2 }),
      heater({ power: 1000, maxTemperature: 100, warmUpTime: 10 }),
    ],
    probe(p) {
      p.at(30);
      const t = temperature(p);
      p.expect(t > 57 && t < 63, `the heater settles near 60 °C, not ${t.toFixed(1)} °C`);
    },
    words: `
## title

How a thermostat works

## summary

A thermostat switches a heater off when it is warm enough, and on again when it cools.

## overview

A heater on its own just gets hotter and hotter. A **thermostat** stops that. It is a switch that feels the temperature.

Inside is a **bimetal strip**: two metals stuck together. One metal grows more than the other when it is warm, so the strip bends. When it bends far enough, it pulls the contacts apart and the heater goes off. When it cools, it straightens and the contacts close again.

So the heater clicks on and off, and the temperature stays close to the **set temperature**.

## components

- **Mains supply**: 230 V AC, with a brown live and a blue neutral.
- **Thermostat**: set to 60 °C. It sits on the heater, so it feels the heater's temperature.
- **Heating element**: 1000 W. On its own it would reach 100 °C.

## circuit

Press **Run** and select the heating element. Watch its temperature climb.

Near 60 °C the thermostat clicks open, and the element cools a little. Then it clicks shut, and the element warms again. Select the thermostat to see its contacts.

Change its **Set temperature** to 40 °C. The element now settles near 40 °C.

## maths

The element warms quickly at first, then more slowly. Left on, it would reach {{ heater.maxTemperature : °C }}. After a time t it is at:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ is its **warm-up time**, {{ heater.warmUpTime : s }}. The thermostat opens at the set temperature plus half the gap, and closes at it minus half the gap:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

The gap between the two switching points is called the **differential**, or hysteresis. Without it, the contacts would chatter on and off many times a second right at the set point, and wear out. A bigger gap means fewer clicks but a wider swing in temperature. Room thermostats use about 0.5 °C; an oven's may be 10 °C.
`,
  },
  {
    id: 'pop-up-toaster',
    issue: 200,
    related: ['missions/make-toast', 'quizzes/heat-and-thermostat-faults'],
    parts: [
      mains(),
      thermostat('live-heater', { setTemperature: 150, mode: 'cut-out' }),
      heater({ power: 1000, maxTemperature: 250, warmUpTime: 10 }),
    ],
    probe(p) {
      p.at(5);
      p.expect(temperature(p) > 100, 'the toaster is warming');
      p.at(30);
      p.expect(temperature(p) < 100, 'the toaster has popped up and is cooling');
    },
    words: `
## title

The toaster that pops up

## summary

A cut-out switches the toaster off once, when the toast is done, and stays off.

## overview

A toaster does not keep your toast warm. It heats it once, then it stops and pops the toast up.

So its switch is a **cut-out**, not a normal thermostat. It opens once when it gets hot enough, and then it stays open. It does not close again as the toaster cools. You have to push the lever down again to make the next slice.

Kettles work the same way. Steam hits a bimetal disc, which snaps over and switches the kettle off.

## components

- **Mains supply**: 230 V AC.
- **Thermostat**: its **Action** is set to **Cut out once**, at 150 °C.
- **Heating element**: 1000 W. On its own it would reach 250 °C.

## circuit

Press **Run** and select the heating element. It warms up fast.

At 150 °C the cut-out opens. The element starts to cool, and the cut-out stays open, even when it is cold again. Select the thermostat to see its contacts.

Press **Run** again to make the next slice.

## maths

The element would get to {{ heater.maxTemperature : °C }} if left on. It cuts out at {{ thermostat.setTemperature : °C }}. The time that takes is:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

With a warm-up time τ of {{ heater.warmUpTime : s }}, that is about {{ heater.warmUpTime * 0.83 : s }}. Turn the set temperature up for darker toast.

## deeper:real-toasters

Many real toasters use a timer, not a thermostat. A small capacitor charges through a resistor; when it reaches a set voltage, an electromagnet lets go of the lever and the toast pops up. The browning knob changes the resistor, so it changes the time. Old toasters used a bimetal strip heated by its own small heater.
`,
  },
  {
    id: 'hot-water-by-morning',
    issue: 200,
    related: ['missions/timed-hot-water', 'quizzes/heat-and-thermostat-faults'],
    parts: [
      mains(),
      part('timer', 'time-switch', { '1': 'live', '2': 'live-heater' }, { onTime: 5, offTime: 25 }),
      heater({ power: 3000, maxTemperature: 80, warmUpTime: 8 }),
    ],
    probe(p) {
      p.at(4);
      p.expect(temperature(p) < 21, 'the water is cold before the on time');
      p.at(24);
      p.expect(temperature(p) > 70, 'the water is hot by the off time');
    },
    words: `
## title

Hot water by morning

## summary

A time switch turns the immersion heater on in the night, so the water is hot when you wake up.

## overview

Many homes heat their water in a tank with an **immersion heater**: a big heating element that sits in the water.

Electricity can be cheaper at night. So a **time switch** turns the heater on late at night, and off again before morning. The tank keeps the water hot until you need it.

A time switch is a clock with contacts. It closes them at its **on time** and opens them at its **off time**, every day.

## components

- **Mains supply**: 230 V AC.
- **Time switch**: on at 5 seconds, off at 25 seconds.
- **Heating element**: 3000 W, like an immersion heater. It warms the water to 80 °C.

## circuit

Press **Run**. The simulation clock starts at midnight. Here, each second stands in for a much longer time in a real night.

For the first 5 seconds the water stays cold. Then the time switch closes and the water heats up. At 25 seconds it opens, and the water slowly cools.

Select the time switch and change its **On at** and **Off at** times.

## maths

The heater is on for:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

A 3000 W heater uses 3 kW. In energy, that is 3 kWh for every hour it is on:

$$ E = P × t $$

## deeper:off-peak

Off-peak tariffs charge less for electricity used at night, when demand is low. The time switch is often set for a few hours before dawn. A well-lagged tank loses only a few degrees a day, so water heated at 4 am is still hot in the evening. Many tanks have a thermostat as well, which switches the heater off once the water reaches about 60 °C.
`,
  },
  {
    id: 'incubator-at-37',
    issue: 200,
    related: ['missions/keep-eggs-warm', 'quizzes/heat-and-thermostat-faults'],
    parts: [
      mains(),
      thermostat('live-heater', { setTemperature: 37, differential: 1 }),
      heater({ power: 100, maxTemperature: 60, warmUpTime: 5 }),
    ],
    probe(p) {
      p.at(10);
      let low = Infinity;
      let high = -Infinity;
      for (let t = 10; t <= 30; t += 0.5) {
        p.at(t);
        low = Math.min(low, temperature(p));
        high = Math.max(high, temperature(p));
      }
      p.expect(
        low > 36 && high < 38,
        `stays within 1 °C of 37 °C (${low.toFixed(2)}–${high.toFixed(2)})`,
      );
    },
    words: `
## title

An incubator at 37 °C

## summary

Eggs need to stay at 37 °C to hatch. A thermostat keeps a small heater right there.

## overview

A hen sits on her eggs to keep them at about 37 °C. An **incubator** does the same job with a heater and a thermostat.

The heater is small: only 100 W. On its own it would warm the box to 60 °C, which is far too hot. The thermostat switches it off just above 37 °C and on again just below.

The thermostat's gap is small too, 1 °C, so the eggs stay within a degree of 37 °C.

## components

- **Mains supply**: 230 V AC.
- **Thermostat**: set to 37 °C, with a 1 °C gap.
- **Heating element**: 100 W. It warms quickly, then the thermostat holds it.

## circuit

Press **Run** and select the heating element. It warms to 37 °C and then stays close to it.

Select the thermostat and watch its contacts open and close. Each time they open, the heater cools a little. Each time they close, it warms again.

Make the thermostat's **Switching gap** bigger. The temperature swings further, but it clicks less often.

## maths

The thermostat holds the heater between:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

The heater is rated at {{ heater.power : W }}. It is on for only part of each cycle, so its average power is less than that.

## deeper:duty-cycle

The fraction of time the heater is on is its duty cycle. Near 37 °C it warms towards 60 °C but cools towards 20 °C, so it is on for about 17 parts in 40: roughly 40% of the time. The average power is then about 40 W. Better incubators use a proportional controller that sets the power smoothly instead of clicking on and off.
`,
  },
  {
    id: 'fridges-move-heat',
    issue: 200,
    related: ['missions/fridge-thermostat-build', 'quizzes/heat-and-thermostat-faults'],
    parts: [
      mains(),
      thermostat('live-cooling', { setTemperature: 4, differential: 2, mode: 'cooling' }),
      lamp('live-cooling', 'neutral', 'lamp', 25),
    ],
    probe(p) {
      p.at(0.5);
      p.expect(glow(p) > 0.9, 'the cooling runs while the fridge is warm');
      p.stim('thermostat', 'temperature', 2);
      p.wait(0.5);
      p.expect(glow(p) < 0.05, 'the cooling stops once the fridge is cold');
    },
    words: `
## title

How a fridge moves heat

## summary

A fridge pumps heat out of the box. Its thermostat runs the pump while the inside is too warm.

## overview

A fridge does not make cold. It **moves heat**. A pump called a **compressor** pushes a special gas round a loop of pipes.

Inside the fridge, the gas spreads out and gets cold, so it takes in heat. Outside, at the back, the compressor squeezes it and it gets hot, so it gives the heat out. That is why the back of a fridge feels warm.

An **air conditioner** is the same machine: it moves heat from inside your room to outside.

A fridge's thermostat works the other way round from a heater's. It closes when it is **too warm**, to run the compressor, and opens when it is cold enough.

## components

- **Mains supply**: 230 V AC.
- **Thermostat**: its **Action** is **Keep cool**, set to 4 °C. Its **Temperature** is the air inside the fridge.
- **Lamp**: it lights while the compressor would run.

## circuit

Press **Run**. The fridge is still at room temperature, so the thermostat is closed and the lamp is on: the compressor is running.

Select the thermostat and slide its **Temperature** down to 2 °C. The contacts open and the lamp goes out: the compressor stops. Slide it up to 6 °C and it starts again.

## maths

The thermostat starts the compressor at:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

and stops it at:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

A fridge is a heat pump. Moving heat takes less energy than making it: a good heat pump moves 3 or 4 joules of heat for every joule of electricity. Run backwards, the same machine can heat a house by taking heat from the cold air or ground outside. That ratio is called the coefficient of performance.
`,
  },
  {
    id: 'solar-lamp',
    issue: 201,
    related: ['missions/sunshine-lamp', 'quizzes/solar-and-backup-faults'],
    parts: [
      part('panel', 'solar-panel', { positive: 'dc-plus', negative: 'dc-minus' }, { power: 100 }),
      part(
        'inverter',
        'inverter',
        { dcPositive: 'dc-plus', dcNegative: 'dc-minus', live: 'live', neutral: 'neutral' },
        { voltage: '24' },
      ),
      lamp('live', 'neutral', 'lamp', 25),
    ],
    probe(p) {
      p.at(1);
      p.expect(glow(p) > 0.9, 'the lamp is lit in full sun');
      p.stim('panel', 'sunlight', 0);
      p.wait(1);
      p.expect(glow(p) < 0.05, 'the lamp goes out in the dark');
    },
    words: `
## title

A solar lamp

## summary

A solar panel turns sunlight into electricity. An inverter turns that into mains for a lamp.

## overview

A **solar panel** is made of many **solar cells**. Each cell turns light into a small DC voltage, about half a volt. Sixty of them in a row give about 30 V.

A mains lamp needs AC, not DC. An **inverter** turns DC into mains AC.

In full sun, the panel makes plenty of power and the lamp is lit. But when the sun goes down, the panel makes nothing, and the lamp goes out. That is the catch with solar power.

## components

- **Solar panel**: 100 W in full sun.
- **Inverter**: DC in, mains AC out. It needs at least 21.6 V to start.
- **Lamp**: 25 W.

## circuit

Press **Run**. In full sun, the inverter starts and the lamp glows.

Select the solar panel and slide its **Sunlight** down to 0, as if night has come. The panel's voltage drops, the inverter stops, and the lamp goes out.

## maths

The panel's power is its voltage times its current:

$$ P = V × I = {{ V(panel) * I(panel) : W }} $$

The inverter loses some power as heat, so the panel must give more than the lamp uses.

## deeper:garden-lights

A garden solar light solves the night problem with a battery. In the day its small panel charges the battery. When a light sensor sees it is dark, a little circuit switches on an LED, which runs from the battery all night. LEDs need only a few hundredths of a watt, so a tiny panel is enough.
`,
  },
  {
    id: 'solar-panels-on-a-roof',
    issue: 201,
    related: ['missions/solar-roof-lamps', 'quizzes/solar-and-backup-faults'],
    parts: [
      part('panel', 'solar-panel', { positive: 'dc-plus', negative: 'dc-minus' }, { power: 300 }),
      part(
        'inverter',
        'inverter',
        { dcPositive: 'dc-plus', dcNegative: 'dc-minus', live: 'live', neutral: 'neutral' },
        { voltage: '24' },
      ),
      lamp('live', 'neutral', 'kitchen', 100),
      lamp('live', 'neutral', 'hall', 60),
    ],
    probe(p) {
      p.at(1);
      p.expect(glow(p, 'kitchen') > 0.9 && glow(p, 'hall') > 0.9, 'both lamps are lit');
    },
    words: `
## title

Solar panels on a roof

## summary

A roof panel feeds an inverter, which runs the lamps in a house. The panel must make more power than they use.

## overview

Solar panels on a roof face the sun. Each one gives up to about 300 W in full sun. An **inverter** turns their DC into mains AC for the house.

The inverter is not perfect. It loses some power as heat, and it uses a little to run itself. So the panels must make more than the lamps and other things use.

If the sun goes behind a cloud, the panels make less power. Real houses are joined to the grid too, so the grid makes up the difference.

## components

- **Solar panel**: 300 W in full sun.
- **Inverter**: about 90% efficient, and it uses 10 W itself.
- **Two lamps**: a 100 W lamp in the kitchen and a 60 W lamp in the hall.

## circuit

Press **Run**. Both lamps light. Select the solar panel to see its voltage and current.

Slide its **Sunlight** down slowly. At first the lamps stay lit. When the panel can no longer give enough power, its voltage falls, and the inverter stops.

## maths

The lamps use {{ kitchen.wattage + hall.wattage : W }}. The inverter adds 10 W, and it is 90% efficient, so the panel must give:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

The simulator measures {{ P(panel) }} from the panel.

## deeper:mppt

A panel gives its most power at one voltage, about 31 V here: its maximum power point. Real solar inverters keep moving their input voltage to find that point as the light changes. This is called maximum power point tracking, or MPPT. Panels on a roof are often wired in strings of ten or more, so the inverter sees several hundred volts.
`,
  },
  {
    id: 'lights-on-in-a-power-cut',
    issue: 201,
    related: ['missions/power-cut-lights', 'quizzes/solar-and-backup-faults'],
    parts: [
      mains(),
      part('backup', 'battery-backup', {
        live: 'live',
        neutral: 'neutral',
        positive: 'dc-plus',
        negative: 'dc-minus',
      }),
      part(
        'inverter',
        'inverter',
        {
          dcPositive: 'dc-plus',
          dcNegative: 'dc-minus',
          live: 'live-house',
          neutral: 'neutral-house',
        },
        { voltage: '24' },
      ),
      lamp('live-house', 'neutral-house'),
    ],
    probe(p) {
      p.at(0.5);
      p.expect(glow(p) > 0.9, 'the lamp is lit with the mains on');
      p.expect(glow(p, 'backup') > 0.9, 'the battery is charging');
      p.set('mains', 'on', false);
      p.wait(1);
      p.expect(glow(p) > 0.9, 'the lamp stays lit in a power cut');
      p.expect(glow(p, 'backup') < 0.05, 'the charging light is out');
    },
    words: `
## title

Lights on in a power cut

## summary

A battery backup unit charges from the mains. When the mains goes off, its battery keeps the lights on.

## overview

In a **power cut**, the mains goes off. Lamps, fridges and routers all stop.

A **battery backup unit** fixes that. While the mains is on, it charges a big battery. The battery feeds an **inverter**, which makes mains AC for the lamps.

When the mains goes off, nothing changes for the lamps. They were running from the battery all along. The battery just stops being charged.

## components

- **Mains supply**: 230 V AC.
- **Battery backup unit**: a 24 V battery with a charger. Its green light is on while it charges.
- **Inverter**: turns the battery's DC into mains AC.
- **Lamp**: 60 W.

## circuit

Press **Run**. The lamp is lit, and the green charging light is on.

Select the mains supply and untick **Switch on**, as in a power cut. The charging light goes out, but the lamp stays lit.

## maths

The lamp uses {{ lamp.wattage : W }}. The inverter is 90% efficient and uses 10 W itself, so the battery gives:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

A 24 V battery that holds 100 Ah stores 2.4 kWh, so it could run this lamp for many hours.

## deeper:ups

A computer's UPS (uninterruptible power supply) works like this. An "online" UPS always runs its load from the inverter, so there is no gap at all when the mains fails. A cheaper "standby" UPS runs the load from the mains and switches to its inverter in a few milliseconds when the mains fails.
`,
  },
  {
    id: 'generator-for-the-house',
    issue: 201,
    related: ['missions/generator-changeover-build', 'quizzes/solar-and-backup-faults'],
    parts: [
      mains({ on: false }),
      part(
        'generator',
        'generator',
        { live: 'live-generator', neutral: 'neutral-generator' },
        { running: true },
      ),
      part(
        'changeover',
        'changeover-switch',
        {
          mainsLive: 'live',
          mainsNeutral: 'neutral',
          generatorLive: 'live-generator',
          generatorNeutral: 'neutral-generator',
          loadLive: 'live-house',
          loadNeutral: 'neutral-house',
        },
        { position: 'mains' },
      ),
      lamp('live-house', 'neutral-house'),
    ],
    probe(p) {
      p.at(0.3);
      p.expect(glow(p) < 0.05, 'the house is dark in the power cut');
      p.set('changeover', 'position', 'generator');
      p.wait(0.3);
      p.expect(glow(p) > 0.9, 'the generator lights the house');
    },
    words: `
## title

A generator for the house

## summary

In a long power cut, a generator can run the house. A changeover switch keeps it safe.

## overview

A **generator** has an engine that turns a coil in a magnet, and makes mains AC.

You must never just plug a generator into the house wiring. If the mains came back on, the two would fight. Worse, the generator could feed the mains cables in the street, where people might be working to fix them.

So the house has a **changeover switch**. In one position it joins the house to the mains. In the other it joins it to the generator. It can never join both.

## components

- **Mains supply**: switched off. There is a power cut.
- **Generator**: running.
- **Changeover switch**: in the **Mains** position.
- **Lamp**: the house's lights.

## circuit

Press **Run**. The mains is off, so the house is dark.

Select the changeover switch and set its **Position** to **Generator**. The lamp lights from the generator.

When the mains comes back, set the switch to **Mains** again. The middle position, **Off**, joins the house to neither.

## maths

The lamp uses {{ lamp.wattage : W }}. A generator must give at least the total power of everything the house runs at once:

$$ P_total = P_lamp + P_fridge + P_kettle $$

A small 2 kW generator can run lights and a fridge, but not an electric shower.

## deeper:break-before-make

A changeover switch is "break before make": it opens one side before it closes the other, so the mains and the generator are never joined, even for an instant. It switches both live and neutral. An automatic transfer switch does the same job by itself: it starts the generator when the mains fails and switches back when it returns.
`,
  },
];

export const HEAT_SOLAR_LESSONS: LessonSpec[] = SPECS.map(({ parts, ...spec }) => ({
  ...spec,
  liveValues: true,
  circuit: bench(parts),
}));
