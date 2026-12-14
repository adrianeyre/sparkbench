# About Sparkbench

Sparkbench is a free 3D electronics simulator that runs in your browser. You place Components on a breadboard, join them with Wires, press **Run** and watch the Circuit behave. LEDs glow, motors turn, buzzers sound and a Component that gets too much current fails, with a plain-English explanation of why.

Nothing to install: open **https://sparkbench.adrianeyre.co.uk** in a modern browser. It also installs as an app and keeps working offline.

![The Bench: a traffic light Circuit running on a 3D breadboard](images/bench.png)

## Who it's for

| Who                          | What Sparkbench gives them                                                              |
| ---------------------------- | --------------------------------------------------------------------------------------- |
| **Curious beginners**        | Visual feedback, guided Missions, forgiving mistakes with friendly explanations         |
| **Hobbyists and makers**     | A free-form sandbox, realistic parts, microcontroller code, shareable builds            |
| **Students**                 | Missions mapped to topics, Lessons with live maths, Quizzes and measuring Instruments   |
| **Teachers and parents**     | Shareable Missions, printable Mission sheets, exam mode, progress kept on the device    |

## What's in it

The site has six sections, all reachable from the top navigation bar.

### Bench

The 3D workbench, and the heart of Sparkbench.

- **354 Components** in collapsible groups: power (batteries, coin and LiPo cells, USB and DC supplies, voltage regulators, function generator), passives (resistors, ceramic, tantalum and supercapacitors, inductors, fuses, potentiometers), indicators (LEDs, RGB LEDs, 7-segment displays, an OLED screen), switches (toggle, slide, DIP, tilt, microswitch, relays), semiconductors (diodes, small-signal, power and Darlington transistors), ICs (op-amps, comparators, ULN2003, optocoupler, motor driver), logic and timers (74HC and CMOS gates, 555 and 556 timers, counters, flip-flops), sensors (light, temperature, humidity, magnetic, flex, force, moisture, motion, sound, infrared, distance), actuators (motors, servos, buzzers, a two-wheeled robot chassis), sound and music (speakers, a piezo disc, an earphone, an LM386 amplifier, a melody chip, tone, music box, chime, siren, alarm, bell, ringer, metronome, noise, drum and sound effects modules, a keyboard, a theremin, a VCO and a step sequencer), microcontroller boards (Nano-, Uno-, Mega-, ESP32-, NodeMCU-, Pico- and Blue Pill-style), a Pi-style single-board computer, a level shifter and an L298N motor driver module, and household wiring (a mains supply, lamps and wall switches, sockets, plugs, appliances, an MCB, an RCD, a consumer unit, a transformer, an electromagnet, a fan, a float switch, an electricity meter, a heating element, a thermostat, a time switch, a solar panel, an inverter, a generator, battery backup and a changeover switch).
- **Boards:** a breadboard, and a perfboard you solder onto.
- **Wiring** by click or tap, with optional auto-wire assist, and full keyboard wiring.
- **Run, Step and Reset**, with a time scale from real time down to slow motion. The solver is a real circuit solver (modified nodal analysis) running in a Web Worker.
- **Faults** shown in 3D: a burnt-out LED, a smoking resistor, a short circuit. **Explain** mode says what happened and why.
- **Instruments:** a multimeter, a two-channel oscilloscope, an eight-channel logic analyser that decodes UART, I2C, SPI, NEC IR and 1-Wire, and live graphs.
- **Three views** of the same Circuit: the 3D **Bench**, a **Schematic** and a **PCB** preview.
- **Microcontroller coding** in a small subset of C or Python, with a code editor and a serial monitor.
- **Saves, Templates, Share links and Embed:** keep Circuits on the device, start from one of 256 Templates grouped by topic and searchable (together they use every Component), share a Circuit as a link, or embed a read-only Bench in another site.
- **Challenges**, a **Daily challenge**, an **Assembly** checklist, and **Why isn't it working?** diagnostics.

### Missions

100 step-by-step builds, from lighting your first LED to timers, logic and sound, grouped into topic sections. Each Step checks your Circuit, offers hints, and unlocks the next Mission. A Mission can be printed as a worksheet.

![Missions: the Light an LED Mission illustrated above the Mission list](images/missions.png)

### Lessons

162 short Lessons in topic sections (basics, resistors, LEDs and diodes, capacitors, switches, transistors, logic, the 555 timer, household wiring and more). Each has a live Circuit you can run and a Maths tab whose numbers follow the Circuit as you change it.

![Lessons: the Ohm's law Lesson illustrated above the Lesson topics](images/lessons.png)

### Quiz

112 Quizzes in topic sections, of four kinds: find the part, read a resistor's colour bands, spot the fault, and predict the output. Each keeps your best score. Turn on **Exam mode** (top right) to hide hints and live values everywhere, with an optional timer.

![Quiz: a colour-band question illustrated above the four Quizzes](images/quiz.png)

### Library

A datasheet for every Component: what it's for, its pinout, its ratings and its Settings. A comparison table sorts Components by their key specs, a resistor colour-band decoder reads any value, and **Place on Bench** puts a Component straight onto the Bench.

![Library: the LED datasheet illustrated above the comparison table](images/library.png)

### Settings

Sound, reduced motion, mode (System, Light or Dark), theme (Workshop bench, Blueprint, Circuit board, Copper, Ultraviolet or Graphite), rendering quality, language (14 to choose from: English, Bahasa Indonesia, Cymraeg, Dansk, Deutsch, Español, Français, Italiano, Nederlands, Norsk bokmål, Polski, Português (Brasil), Svenska and Türkçe), and a list of keyboard shortcuts. Settings apply straight away and are remembered on the device.

![The Bench in dark mode](images/bench-dark.png)

## On phones and tablets

Sparkbench works on touch screens. The Parts drawer and Properties panel become sheets, the toolbar scrolls sideways, every control is at least 44 × 44 px, and the section illustrations switch to a design made for a phone's width.

![Sparkbench on a phone: the Missions page](images/phone.png)

## Browsers

The latest two versions of Chrome, Edge, Firefox and Safari, plus Safari on iOS and Chrome on Android. Sparkbench draws the Bench with WebGPU where the browser has it, and WebGL 2 otherwise; it says so clearly if a browser has neither.

## Privacy

Sparkbench has no accounts, no tracking and no analytics. Your Circuits, saves and progress stay in your browser's own storage (IndexedDB and localStorage). A Share link carries the Circuit inside the link itself, and nothing is uploaded.

## Accessibility

Sparkbench is built to meet [WCAG 2.2](https://www.w3.org/TR/WCAG22/) at Level AA ([ADR-0039](architectural-decision-record/0039-brand-seo-footer-and-wcag-22-aa.md)): full keyboard control (including wiring), visible focus, screen-reader labels, colour never the only cue, large touch targets, and a reduced-motion setting that also stills the section illustrations. The [accessibility audit](accessibility-audit.md) records what has been checked.

## Next

- [Using Sparkbench](user-guide.md): a tour of the Bench and every section
- [Set it up on your own computer](setup/README.md): Windows, macOS and Linux
