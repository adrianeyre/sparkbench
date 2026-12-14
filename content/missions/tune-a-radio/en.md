<!-- Mission 366. Words only: the circuit and checks are in tune-a-radio.json. -->

## title

Tune a radio with a voltage

## summary

A radio’s tuning knob is just a potentiometer. Build the tuning half: a varactor whose capacitance the knob sets through a voltage.

## complete

The tuner works. A varactor is a diode held backwards, and its junction is a capacitor whose plates move apart as the reverse voltage grows. More volts, less capacitance, and a higher station.

## step:add-varactor

Add the **varactor (BB910)** backwards: its cathode (**K**) to the 100 kΩ resistor and its anode (**A**) to −. Press **Run**: the knob’s 4.5 V now holds it backwards.

## step:tune-up

Tune to a higher station: turn the knob towards +, to **0.1**. The varactor gets about 8 V, and its capacitance falls.

## tip:tune-up

Select the knob and set its **Wiper** to 0.1.

## hint:needs-varactor

Drag a **Varactor diode (BB910)** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:varactor-anode

The varactor’s anode (**A**) must reach the blue − rail.

## hint:varactor-forwards

The varactor’s cathode should be a few volts above −. Is it the wrong way round? K goes to the resistor.

## hint:not-tuned

The varactor should have about 8 V. Set the knob’s **Wiper** to 0.1.

## deeper:why-a-big-resistor

The tuned circuit wiggles millions of times a second. The 100 kΩ resistor lets the slow tuning voltage through but stops the knob’s wires from loading the fast signal.
