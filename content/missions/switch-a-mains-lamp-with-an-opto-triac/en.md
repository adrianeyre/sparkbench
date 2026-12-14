<!-- Mission 385. Words only: the circuit and checks are in switch-a-mains-lamp-with-an-opto-triac.json. -->

## title

Switch a mains lamp with an opto-TRIAC

## summary

Never work on real mains: this is a simulation. A MOC3021 lets a 9 V switch turn on a mains lamp, with only light crossing between the two sides.

## complete

Your opto-TRIAC switch works. The 9 V side and the mains side are never joined by a wire. That is how a board can switch mains safely.

## step:add-opto

Never work on real mains: this is a simulation. Add a **MOC3021**. Pin 1 (its LED’s anode) goes to the 470 Ω resistor and pin 2 to the black wire. Pin 6 goes to the 100 Ω resistor, and pin 4 to the TRIAC’s gate.

## step:switch-on

Select the switch and tick **Switch on**, then press **Run**. The MOC3021’s LED shines on its own small TRIAC. That fires the BT136, and the lamp lights.

## tip:switch-on

Select the switch and tick **Switch on**, then press **Run**.

## hint:needs-opto

Drag a **MOC3021** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:led-side-not-wired

The LED side: pin 1 to the 470 Ω resistor, pin 2 to the black wire. Pin 1 has the dot.

## hint:triac-side-not-wired

The TRIAC side: pin 6 to the 100 Ω resistor, pin 4 to the BT136’s gate.

## hint:lamp-current

The lamp is not getting enough current yet.

## hint:lamp-dark

The lamp is dark. Tick **Switch on**, and check the MOC3021 is the right way round: pin 1 has the dot.

## deeper:isolation

Inside the MOC3021, the LED and the light-driven TRIAC are kept apart by clear plastic that can stand off thousands of volts. Its small TRIAC can’t carry a lamp’s current, so it fires a bigger one, the BT136.

## deeper:switch-on-moment

The MOC3021 fires the moment its LED lights, even at the top of the wave. Real circuits use a bigger resistor, about 360 Ω, to limit that first pulse. A MOC3041 waits for the wave to cross zero before it fires.
