<!-- Mission 211. Words only: the circuit and checks are in pick-a-schmitt-nand.json. -->

## title

Pick a Schmitt NAND

## summary

A Schmitt NAND flasher that only runs while its switch is on.

## complete

The switch is the gate’s enable. With it on, the NAND acts as an inverter and the flasher runs. With it off, the output stays high and the LED stays dark. The 74HC132 and the CD4093 both work this way.

## step:add-chip

A **toggle switch** and its 10 kΩ resistor are ready. Add a **Schmitt NAND gate** chip across the middle gap, by the switch. Either will do: a 74HC132 or a CD4093.

## step:add-timing

Add a 47 kΩ **resistor** from the gate’s output to its second input. Add a 10 µF **capacitor** from that input to the − side, + leg on the input. Add a blue **LED** and a 330 Ω **resistor** from the + side to the output. Select the switch and tick **Switch on**. Press **Run**.

## hint:needs-gate

Drag the Schmitt NAND chip from the **Parts** drawer to the middle gap.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-resistor

Drag the resistors from the **Parts** drawer.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:keep-running

Keep it running for a couple of seconds so you can see it flash.

## hint:never-on

The LED has not come on. Is the switch ticked **Switch on**, and does the LED face the right way?

## hint:never-off

The LED stays on. Check that the resistor and capacitor are set to 47 kΩ and 10 µF.

## deeper:enable

A NAND gate with one input held high acts as a NOT gate. With that input low, the output is stuck high. So the second input is an **enable**: it lets the clock run, or stops it.
