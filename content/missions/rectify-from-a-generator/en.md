<!-- Mission 262. Words only: the circuit and checks are in rectify-from-a-generator.json. -->

## title

Rectify and smooth

## summary

A function generator swings both ways. A bridge rectifier and a capacitor turn it into a steady voltage.

## complete

The bridge made the generator’s swing flow one way, and the capacitor filled the gaps between the bumps. Only a small ripple is left, so the LED glows steadily.

## step:add-bridge

The supply is a **function generator**. Its voltage swings + and − 50 times a second. Add a **bridge rectifier**. Its two **~** legs go to the red and black wires. Its **+** leg goes to the resistor.

## step:add-led

Add the **LED** from the resistor to the bridge’s **−** leg, long leg by the resistor. Press **Run**. It lights, but it flickers a little, 100 times a second.

## step:add-capacitor

Add an **electrolytic capacitor** across the bridge’s **+** and **−** legs. Its long leg, marked **+**, goes to the bridge’s **+** leg. Set its **Capacitance** to 470 µF. Press **Run**. The voltage now stays up between the bumps.

## hint:needs-generator

The supply should be a function generator. Leave it as it is.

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

## hint:needs-capacitor

Drag an electrolytic capacitor from the **Parts** drawer onto the board.

## hint:capacitor-not-in-place

The capacitor goes across the bridge’s + and − legs, with its + leg by the bridge’s + leg.

## hint:not-smooth

The voltage still drops low between the bumps. Is the capacitor in place?

## deeper:ripple

Without the capacitor, the bridge’s output falls to nothing 100 times a second. The capacitor stores charge on each peak and gives it back in the gaps. A bigger capacitor gives a smaller ripple. A bridge loses about 1.4 V, because two diodes conduct each time.
