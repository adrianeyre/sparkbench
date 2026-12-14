<!-- Mission 252. Words only: the circuit and checks are in a-tiring-battery.json. -->

## title

A tiring battery

## summary

A battery pack lights an LED. Watch what happens to the glow as the battery runs down.

## complete

The LED got dimmer as the voltage fell. Cells and batteries start at their full voltage and slowly sag as they are used. Any battery behaves like this: AA, AAA, 18650, LiPo or lead-acid. The pack is the red + and − pair that powers the board.

## step:add-lamp

A pack of four **AA** cells powers the board. Add a **resistor** and a **red LED**, one after the other, from the + rail to the − rail. Set the resistor to 470 Ω. Put the LED’s long leg by the resistor. Press **Run**.

## step:run-down

Now let the battery run down. Select the battery and set its **Voltage** to 4.5 V, as if it is nearly flat. Press **Run**. The LED is dimmer. Any battery can run down like this, whether it is an **AA**, a **LiPo** or a **lead-acid** battery.

## tip:run-down

Select the battery, set **Voltage** to 4.5 V and press **Run**.

## hint:needs-resistor

Drag a **resistor** from the **Parts** drawer onto the board.

## hint:needs-led

Drag an **LED** from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:battery-voltage

The battery should give about 6 V. Select it and check its **Voltage** is back at its start value.

## hint:led-current

The LED’s current isn’t right. Is the resistor set to 470 Ω?

## hint:led-dark

The LED is dark. Is it the right way round, with the resistor in series?

## hint:led-too-bright

Too much current flows through the LED. Is the resistor set to 470 Ω?

## hint:battery-sag

Select the battery and set its **Voltage** to 4.5 V.

## hint:battery-full

The battery is still full. Set its **Voltage** down to 4.5 V.

## hint:led-dimmer

The LED’s current isn’t right. Is the resistor still 470 Ω?

## hint:led-still-bright

The LED is still bright. Lower the battery’s **Voltage** to 4.5 V.

## deeper:voltage-and-size

Cells add up when you join them in a row. Each AA gives 1.5 V, so four give 6 V and eight give 12 V. A bigger cell, such as a D, is still 1.5 V. It simply lasts longer, because it holds more energy.

## deeper:ohms-law

The resistor gets the battery voltage minus the LED’s 2 V. On 6 V that is 4 V, so 4 ÷ 470 gives about 8.5 mA. On 4.5 V it is 2.5 ÷ 470, about 5 mA.
