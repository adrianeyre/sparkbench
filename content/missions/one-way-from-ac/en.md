<!-- Mission 31. Words only: the circuit and checks are in one-way-from-ac.json. -->

## title

One way from AC

## summary

A bridge of four diodes turns current that swings both ways into current that flows one way.

## complete

The bridge sends both halves of each wave the same way through the LED. The LED lights on every half wave, even though the generator keeps swapping + and −.

## step:add-bridge

The supply is a function generator. Its voltage swings + and − 50 times a second. Add a **bridge rectifier**. Its two **~** legs go to the red and black wires. Its **+** leg goes to the resistor.

## step:add-led

Add a **LED** from the resistor to the bridge’s **−** leg. Press **Run**. The LED lights, because current now flows through it one way only.

## hint:needs-bridge

Drag a bridge rectifier from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:ac-not-joined

The two legs marked ~ take the swinging voltage: one to the red wire, one to the black wire.

## hint:dc-not-to-resistor

The bridge’s + leg must share a column with the resistor.

## hint:led-not-in-place

The LED goes from the resistor to the bridge’s − leg: long leg by the resistor.

## hint:keep-running

Keep the Run going for a moment.

## hint:led-dark

The LED stays dark. Is it the right way round?

## deeper:how-the-bridge-works

On each half wave, two of the four diodes conduct and two block. Whichever way the generator pushes, current leaves the bridge by its + leg and comes back by its − leg. Each path goes through two diodes, so about 1.4 V is lost. A capacitor after the bridge would smooth the bumps into a steady voltage.
