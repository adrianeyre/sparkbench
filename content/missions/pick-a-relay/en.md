<!-- Mission 284. Words only: the circuit and checks are in pick-a-relay.json. -->

## title

Pick a relay

## summary

A relay is a switch worked by a magnet. Its coil needs the right voltage: 3, 5, 12 or 24 V.

## complete

The coil clicked the relay over, and the contacts lit the LED. A 3 V, 5 V, 12 V or 24 V relay all work, but each one needs a supply that matches its coil. The coil and the contacts are not joined, so a small circuit can switch a different one.

## step:add-relay

A green LED with a 1 kΩ resistor is on the board. Add a **relay**. Its **C1** Pin goes by the red wire and its **C2** Pin by the black wire. Its **COM** Pin goes by the red wire, and its **NO** Pin to the resistor. Use the **12 V relay**, or any other: **3 V**, **5 V** or **24 V**.

## step:match-coil

Select the **DC supply** and set its **Voltage** to match the relay’s coil: 12 V for the 12 V relay. Press **Run**. The relay clicks over and the LED lights.

## tip:match-coil

Select the **DC supply** and set its **Voltage** to match the relay’s coil. Press **Run**.

## hint:needs-relay

Drag a relay from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:coil1-not-to-plus

The relay’s C1 Pin must share a column with the red wire.

## hint:coil2-not-to-minus

The relay’s C2 Pin must share a column with the black wire.

## hint:com-not-to-plus

The relay’s COM Pin must share a column with the red wire.

## hint:no-not-to-lamp

The relay’s NO Pin must share a column with the resistor’s free leg.

## hint:coil-current

The coil current is not right yet.

## hint:coil-weak

Almost no current flows through the coil. Is the coil across the red and black wires?

## hint:lamp-current

The LED current is not right yet.

## hint:lamp-dark

The LED is dark, so the relay has not clicked over. Set the **DC supply** voltage to match the relay’s coil.

## deeper:coil-voltages

A relay’s coil works like a resistor. A 5 V relay coil is about 70 Ω, so it takes about 70 mA at 5 V. A 12 V coil is about 400 Ω and takes 30 mA. A 24 V coil is about 1600 Ω and takes 15 mA. A relay needs about three quarters of its coil voltage to pull in, and lets go at about a tenth.
