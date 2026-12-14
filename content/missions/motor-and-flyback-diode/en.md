<!-- Mission 9. Words only: the circuit and checks are in motor-and-flyback-diode.json. -->

## title

Motor with a transistor and flyback diode

## summary

Switch a motor with a transistor, see what happens when you switch it off, and protect the transistor with a diode.

## complete

You switched a motor with a transistor, and saw the spike from its coil break the transistor. Then a flyback diode gave the coil's current a safe path, so the transistor survived.

## step:add-transistor

A motor needs more current than a small switch should carry. Let a **transistor** do the heavy work.

Add an **NPN transistor**. Its emitter goes in the black wire's column, its base in the 1 kΩ resistor's column, and its collector in the column with the motor's black wire.

## step:switch-on

Press **Run**, then turn the toggle switch **On**. A small current flows into the base, and the transistor lets a big current flow through the motor.

## tip:switch-on

Press **Run**, then click the toggle switch on the Bench to turn it on.

## step:switch-off

Now turn the switch **off** and see what happens to the transistor.

## tip:switch-off

Click the toggle switch again to turn it off. Then read the Faults list.

## step:add-diode

The transistor broke! A motor has a coil of wire inside. When its current stops suddenly, the coil makes a big voltage spike. Here it was far more than the transistor can take.

Add a **diode** across the motor to protect it. Its striped end (the **cathode**) goes in the motor's red wire column. Its other end goes in the motor's black wire column. Adding it ends the Run, which gives you a new transistor.

## step:switch-on-again

Press **Run** and switch the motor on again.

## tip:switch-on-again

Press **Run**, then click the toggle switch to turn it on.

## step:switch-off-safely

Now switch it off again. This time the coil's current goes round through the diode, and the transistor is safe.

## tip:switch-off-safely

Click the toggle switch to turn it off, and keep the Circuit running.

## hint:needs-transistor

Drag an NPN transistor from the **Parts** drawer.

## hint:emitter-not-to-minus

The transistor's emitter (the leg marked E) must be in the black wire's column, so it joins the − rail.

## hint:collector-not-to-motor

The transistor's collector (the leg marked C) must share a column with the motor's black wire.

## hint:base-not-to-resistor

The transistor's base (the middle leg, B) must share a column with the 1 kΩ resistor's free end.

## hint:motor-current

The motor isn't running as it should yet.

## hint:motor-not-spinning

The motor isn't turning. Is the switch on? Check the transistor's legs.

## hint:not-damaged-yet

Turn the switch off while the motor is running.

## hint:needs-diode

Drag a diode from the **Parts** drawer.

## hint:diode-backwards

The diode must go across the motor, with its striped end (the cathode) on the motor's red wire side.

## hint:transistor-damaged

The transistor broke again. Check the diode: its striped end must face the + side.

## hint:motor-still-on

The motor is still running. Turn the switch off.

## deeper:why-the-spike

A coil stores energy in its magnetic field while current flows. It tries to keep that current flowing. When the transistor switches off, the current has nowhere to go, so the coil pushes the voltage up until something gives way: here, the transistor, which can take only 40 V.

The diode is called a **flyback diode**. While the motor runs, it's the wrong way round to conduct, so it does nothing. At switch-off, the coil's current flows round through the diode and the motor's own resistance, and dies away safely in well under a thousandth of a second.
