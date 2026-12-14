# Sparkbench

A browser-based 3D electronics simulator for building, running and learning about circuits on a virtual bench.

## The bench and what goes on it

**Bench**:
The single 3D space where boards and components are placed, wired and run. Sandbox, missions, quizzes and assembly are all modes of the Bench.
_Avoid_: Stage, workbench (as a separate place), scene

**Board**:
Something components are mounted on: a breadboard, a perfboard or a microcontroller board.
A microcontroller board plugs into a breadboard like a Component and carries its own program (ADR-0039).
_Avoid_: Part

**Microcontroller board**:
A Board with a programmable chip that runs the user's program and drives its Pins. Each kind is a generic look-alike of a well-known board, named by its style and chip (such as "Uno-style board (ATmega328P)"), with the real board's pinout and logic voltage but no logos or trademarked names.
_Avoid_: Arduino, dev board, development board, MCU (in user-facing text)

**Microcontroller chip**:
A bare programmable chip placed on a breadboard or other Board like a Component, carrying its own Program as a Microcontroller board does. It needs power wired to it and, when its clock Setting is external, a crystal.
_Avoid_: Bare MCU, chip on its own

**Shield**:
A Board that stacks onto a Microcontroller board's headers, so its Pins join the board's Pins without Wires, and that Components can be fitted to. It fits only a board whose header layout it matches (Uno-style or Mega-style), and moves with that board.
_Avoid_: Hat, add-on board, expansion board

**Single-board computer**:
A Board that is a small whole computer (a generic look-alike of a well-known one) running a Python Program and driving its header Pins. It sits on the Bench beside the breadboard. It is not a Microcontroller board.
_Avoid_: Raspberry Pi, SBC, computer (on its own)

**Robot chassis**:
A Board for a wheeled robot: two driven wheels with built-in motors, a castor, a head (an ultrasonic sensor on a servo) and two front bump switches, all with terminals to wire to. Everything in the Circuit rides on it. On the Bench its wheels spin freely, as if propped up; in the Arena it drives.
_Avoid_: Robot car, rover, kit

**Board feature**:
Something built into a Microcontroller board or Single-board computer, such as its chip, regulator, crystal, reset button or headers. Board features can be named, shown and taken off in a board rebuild, but cannot be wired to or removed during a Run.
_Avoid_: Part, on-board component

**Logic voltage**:
The voltage a Microcontroller board's I/O Pins work at: 5 V or 3.3 V. Feeding a higher voltage into a Pin than its logic voltage damages it.
_Avoid_: I/O voltage, logic level (for the board's rating)

**Component**:
A single electronic item placed on a Board, such as a resistor, LED, 555 timer or sensor.
_Avoid_: Part, device, element

**Bench-mount Component**:
A Component that sits straight on the Bench beside the breadboard instead of on a Board, with screw terminals that Wires connect to, such as the Mains supply, a lamp holder or a consumer unit (ADR-0067).
_Avoid_: Free-standing part, off-board component

**Catalogue entry**:
One thing you could buy, offered in the parts drawer as a Component, Board or Bench-mount Component. It gets its own Catalogue entry only when its pins, pinout, behaviour or look differ from every other one. Values such as resistance, Zener voltage, LED colour or crystal frequency are Settings, not separate Catalogue entries.
_Avoid_: Part, library entry, item, product

**Family**:
A named group of Catalogue entries that do the same job and differ only in ratings, pinout or package, such as small-signal NPN transistors or single op-amps. A Mission Step can accept any member of a Family.
_Avoid_: Category, class, type, variant group

**Mains supply**:
The simulated household supply on the Bench: live, neutral and earth at 230 V 50 Hz or 120 V 60 Hz, an alternating sine wave. Readings on it are RMS. Real mains is never wired by learners; every household Lesson says so.
_Avoid_: Wall power, AC source (in user-facing text)

**Protective device**:
A fuse, MCB or RCD that opens a circuit when the current is unsafe. An MCB or RCD trips and is reset by hand; a fuse blows and stays open until the Run is Reset.
_Avoid_: Breaker (on its own), safety switch

**Wire**:
A jumper connecting two connection points, drawn by the user.
_Avoid_: Lead, cable

**USB link**:
A Wire between two boards' USB Pins. It carries 5 V (so one board can power the other) and a serial port both ways, such as a Single-board computer's `/dev/ttyACM0` to a Microcontroller board's `Serial`.
_Avoid_: USB cable (until there is a cable Component), serial cable

**Circuit**:
Everything on the Bench at once: boards, components and wires, as laid out physically.
_Avoid_: Build, project, design

## Connections

**Pin**:
A connection point on a Component.
_Avoid_: Leg, terminal, lead

**Hole**:
A connection point on a breadboard or perfboard that a Pin or Wire can sit in.
_Avoid_: Socket, slot

**Pad**:
A solderable connection point on a Board (for example a perfboard or microcontroller board header). A perfboard's Pads are not joined to each other; a Pin on a Pad is connected only once it is soldered.

**Solder joint**:
A Pin soldered to the Pad it sits on, which joins the Pin to the Pad's Net. Saved in the Circuit as `{ id, componentId, pinId }`. A Wire ending on a Pad needs no Solder joint.
_Avoid_: Weld, solder point

**Track cut**:
A break made in a stripboard's copper strip at a Hole, splitting the strip into two separate Nets.
_Avoid_: Strip cut, track break

**Solder bridge**:
Solder joining two neighbouring Pads on one Board, so they are in the same Net. Saved in the Circuit as `{ id, boardId, from, to }` (Pad ids).
_Avoid_: Jumper (that is a Wire), trace

**Net**:
A set of Pins, Holes and Pads that are electrically joined, through Wires or a Board's internal connections. Nets are worked out from the Circuit, never placed directly.
_Avoid_: Connection, trace (except in the PCB view)

**Pin callout**:
A label on the Bench from a board's Pin to a Component Pin in the same Net, naming the board Pin as a Program does (`D7`, `GPIO 5`, `GP15`, `PA0`), with leader lines to both Pins. A Bench aid: view state that never changes the Circuit. The Schematic shows the same names as net labels.
_Avoid_: Pin label, wire tag

**Node**:
The simulator's view of a Net: one point with a single voltage.
_Avoid_: Using "node" in user-facing text; say "unconnected pin" or "floating net" instead

## Running

**Run**:
One period of simulation of the Circuit, from pressing Run until Reset. Anything that happens during a Run, including damage, belongs to that Run.
_Avoid_: Simulation (for the user-facing idea), session

**Fault**:
A problem detected before or during a Run, such as a short, an over-current or an unconnected pin, with a plain-English explanation and a suggested fix.
_Avoid_: Error, failure

**Setting**:
An adjustable value on a Component that stays where it is left, such as a resistor value, toggle position or potentiometer position. Settings are part of the Circuit.
_Avoid_: Property, parameter, state

**Stimulus**:
A momentary outside input during a Run, such as holding a push button, a light level, a temperature, a nearby magnet, the colour in front of a colour sensor or the picture in front of a camera (one of a few built-in pictures, [ADR-0105](docs/architectural-decision-record/0105-a-picture-stimulus-is-a-built-in-picture-by-index.md)). Stimuli are not part of the Circuit.
_Avoid_: Input, interaction (as the noun for this)

**Tolerance**:
How far a Component's real value may be from the value printed on it, such as ±5% for a resistor. With tolerances on, each Component has an actual value within its tolerance of its nominal (Setting) value, the same every time for the same Circuit.
_Avoid_: Variation, error (for this idea)

**Instrument**:
A virtual tool that measures or drives a Circuit during a Run without being part of it, such as the multimeter, oscilloscope, logic analyser, function generator or live graph.
_Avoid_: Tool, meter (as the general term)

**Decoder**:
The logic analyser's reader for one bus protocol (UART, I2C, SPI, NEC IR, 1-Wire …): it lays a bus message out as HIGH and LOW levels on its lines and reads it back as labelled bytes (ADR-0102). A Step check can ask for a byte a Decoder read.
_Avoid_: Parser, sniffer

**Program**:
The code a Microcontroller board runs, kept with it as part of the Circuit. Written in the C subset, or in the Python subset on boards that take Python. A Program records its language; a board that takes both (the Pico-style board) lets you choose.
_Avoid_: Sketch, firmware, script

**Value chip**:
A value in a sample Program (a delay, an angle, a threshold, a colour or an on/off level) that a Template or Mission marks for tweaking. It is shown as a clickable token in the code that opens a slider, swatch, choice or switch, and can be linked to the Component it changes on the Bench. The value itself is always just text in the Program.
_Avoid_: Knob, slider (for the token itself), parameter

**Program file**:
One named file of a Program, such as `main.py`, `mylib.py`, `main.cpp` or `pins.h`. A Program is an ordered list of them, compiled and run together; the first is its Entry file.
_Avoid_: Tab, sheet, document

**Entry file**:
The Program file a Program starts from: `main.py` for Python, `main.cpp` for C. Every Program has one; it can't be renamed or deleted.
_Avoid_: Main file, start file

**Built-in library**:
One of a fixed set of well-known microcontroller libraries (such as Servo) that a Program can include and use as it would on a real board. Users cannot add their own.
_Avoid_: Plugin, package, module (for this idea)

**Flow chart**:
A diagram of a Program's decisions and actions, drawn automatically from the Program, that shows which part is running during a Run.
_Avoid_: Flowchart, program flow, diagram

**Bus**:
Wires that carry messages between a Microcontroller board and other boards or devices: serial (UART, TX to RX), I2C (SDA and SCL), SPI (clock, data and a chip-select wire per device), 1-Wire (one data wire with a pull-up, shared by devices that each have their own ROM code), a sensor's one data wire or an addressable LED's data line. A message gets through only when the wiring, ground, levels and settings are right.
_Avoid_: Protocol, link (for the wires themselves)

**Serial monitor**:
The panel that shows what each Microcontroller board prints with `Serial` during a Run, and sends text typed into it to a board.
_Avoid_: Console, terminal, log

**REPL**:
What a board's Serial monitor becomes once its Python Program ends: each line typed is run as Python in the Program's names, and its result printed, until the Run ends.
_Avoid_: Shell, console, prompt (on its own)

**Pretend network**:
The Wi-Fi network and web server that Wi-Fi boards use during a Run. It lives inside the Run, is empty at the start and gone at Reset, and nothing on it leaves the browser.
_Avoid_: Internet, cloud, server (on its own)

**Serial plotter**:
The panel that draws numbers each Microcontroller board prints with `Serial` during a Run as live lines on a graph.
_Avoid_: Plot, chart (on their own)

**IR remote**:
A handheld Bench-mount Component with keys that, pressed during a Run, send IR messages to the IR receivers on the Bench.
_Avoid_: Remote control, TV remote, clicker

**IR message**:
One burst of coded infrared light, such as a single key press, made of a protocol (such as NEC), an address and a command. Sent by an IR remote or an IR LED a board drives, and received by every IR receiver that is not covered.
_Avoid_: IR signal, IR code (for the whole burst)

**Radio link**:
Two radio Components on the Bench, such as a pair of nRF24 or Bluetooth serial modules, whose Settings match (channel and address, or pair name), so messages pass between them with no Wire. It lives inside the Run, like the Pretend network.
_Avoid_: Wireless connection, pairing (as the noun)

**Network monitor**:
The panel that lists every request a Wi-Fi board makes to the Pretend network during a Run: its time, board, method, path, body and status.
_Avoid_: Network log, traffic view

**Explain mode**:
A mode where selecting a Component shows its live voltage, current and power with a short description.

**Time scale**:
How fast simulated time passes compared with real time during a Run.

## Household wiring

**Mains supply**:
The simulated household AC supply Component: 230 V at 50 Hz or 120 V at 60 Hz, with live, neutral and earth terminals. It is only ever a simulation; the app never suggests working on real mains.
_Avoid_: Wall socket, grid, power point

**Live, neutral and earth**:
The three conductors of household wiring. Live carries the supply voltage (brown); neutral is the return (blue); earth is the safety conductor (green and yellow).
_Avoid_: Hot, phase, line (in the app's words)

**Heating element**:
A Component that turns its power into heat and has a temperature during a Run, such as a kettle's, a toaster's or an immersion heater's element.
_Avoid_: Heater resistor

**Thermostat**:
A Component whose contacts open and close at a set temperature. It feels the temperature of the heating element it is wired to, or its temperature Stimulus when it has none. Its Action is to keep warm, keep cool or cut out once.
_Avoid_: Temperature switch, stat

**Cut-out**:
A thermostat that opens once at its temperature and stays open until the next Run, as in a toaster or a kettle.
_Avoid_: Fuse (a fuse melts; a cut-out does not)

**Time switch**:
A Component whose contacts close at an on time and open at an off time, every day of simulated time.
_Avoid_: Timer (that is a 555 or a microcontroller's), programmer

**Inverter**:
A Component that turns DC from a battery or solar panel into mains AC, drawing as much power from its DC side as it gives out, plus its losses.
_Avoid_: Converter, UPS

**Changeover switch**:
A switch that joins the house to the mains or to a generator, never both at once.
_Avoid_: Transfer switch, selector

## Views

**Schematic**:
The automatically drawn circuit diagram of the current Circuit, shown as an alternative to the 3D Bench.
_Avoid_: Diagram

**Arena**:
A view of the current Circuit as a robot driving on a floor with obstacles, shown as an alternative to the 3D Bench. Available only when the Circuit has a Robot chassis.
_Avoid_: Test track, playground, world

**Goal zone**:
A flat, marked area of the Arena for the robot to reach. Robot Missions and Challenges check that it gets there.
_Avoid_: Target, finish line, checkpoint

**Floor marking**:
A line or patch of tape painted on the Arena floor that the robot's line sensors can see, such as a track to follow. Saved with the Arena.
_Avoid_: Track, path, line (on its own)

**Embed**:
A cut-down, read-only Bench shown inside another website.

**Theme**:
How the app and the 3D Bench look: Workshop bench, Dark lab or Blueprint. Wire, Component and Fault colours are the same in every theme.
_Avoid_: Skin, mode (for this idea)

**Quality level**:
Low, medium or high: how much the Bench draws (shadows, effects such as sparks, and small detail on far Components). It never changes what a Run computes.
_Avoid_: Graphics settings, detail level

## Learning

**Lesson**:
A short teaching unit on one topic, with Overview, Components, Circuit and Maths tabs and a live Circuit.

**Mission**:
A guided build made of steps, each checked automatically against the Circuit.
_Avoid_: Tutorial, level

**Step**:
One stage of a Mission, passed when the Circuit meets its check, regardless of which exact Holes are used.

**Ghost hint**:
A see-through preview on the Bench showing one suggested place for the next Component or Wire.

**Do this Step**:
The Mission control that builds the current Step from its Ghost hint, as one undoable change. It places Components and Wires but never changes their Settings, and is hidden in Exam mode.

**Challenge**:
A goal to reach with no step-by-step guidance (a target to hit or a broken Circuit to fix), checked automatically.

**Daily challenge**:
A Challenge generated from the date, the same for everyone on that day. Completing it on days in a row builds a streak kept on the device.

**Quiz**:
A question-based exercise such as find-the-part, resistor colour bands, spot the fault or predict the output.

**Exam mode**:
A setting for Missions, Challenges and Quizzes that hides every aid (hints, Ghost hints, Explain mode values, auto-wire suggestions), with an optional timer.
_Avoid_: Test mode

**Diagnosis**:
A probable cause found by "Why isn't it working?": a rule that fits the Circuit or its last Run, with what to highlight, why it matters and how to fix it.

**Topic**:
One subject area of the course, such as basics, transistors or sound and music. Every Lesson, Mission, Quiz and Template belongs to one, and the learning pages list them in a section per Topic.
_Avoid_: Category, chapter

**Template**:
A ready-made Circuit that opens on the Bench ready to switch on and change.
_Avoid_: Demo circuit, example, starter

**Assembly**:
A mode where a Circuit's Components are taken out to a tray and the user places each one back in position and solders it.
_Avoid_: Disassemble mode, build mode

**Sandbox**:
Free building on the Bench with no goal.
