# Fifty more Components, built from the existing primitives

The library grows from 43 to 93 Components (`src/model/definitions/extras.ts`). Every new part is described with the electrical primitives the solver already has (resistor, capacitor, inductor, voltage and current sources, diode, BJT, switch and digital blocks), so the solver, Faults, tolerances and schematic all work without changes:

- **Power:** AA cell, 4 × AA pack, coin cell, LiPo, USB 5 V, and 7805, 7809 and 3.3 V regulators (a Zener reference with a pass transistor).
- **Passives:** ceramic, tantalum and supercapacitors, inductor, fuse, trimmer and slide potentiometers.
- **Semiconductors:** Schottky, germanium and 3 A rectifier diodes; BC547, BC557, 2N2222, BD139, TIP120 and TIP125.
- **ICs:** LM358, LM324, LM339, ULN2003, PC817 optocoupler.
- **Logic:** 556 dual timer, 74HC14, and CD4011/4001/4081/4071/4070/4069 CMOS gates that run from 3 to 15 V.
- **Switches:** slide, 4-way DIP, tilt, lever microswitch, and a 12 V relay.
- **Sensors:** flex, force, soil moisture, PTC thermistor, PIR, sound and IR obstacle modules.
- **Actuators:** a vibration motor.

Each has a 3D model built from code (new builders for TO-220 packages, inductors, fuses, slide switches, strip sensors, sensor modules and tilt switches), a schematic symbol, a datasheet entry, search aliases and names in English, German and French. Numeric Stimuli (bend, force, moisture, quietness, tilt) get sliders through ADR-0022, and on/off Settings toggle with a click on the Bench.

Two related fixes:
- **Schematic blocks** now size themselves to their Pin labels and name, and the layout leaves room for designator labels, so text no longer spills over the symbol.
- **Selection sync:** a Component chosen on the Bench is highlighted, marked "Selected" and scrolled into view in the Components list, and choosing one in the list selects it on the Bench, for Wires too.
