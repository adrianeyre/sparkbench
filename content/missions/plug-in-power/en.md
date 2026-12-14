<!-- Mission 253. Words only: the circuit and checks are in plug-in-power.json. -->

## title

Plug-in power

## summary

A bench supply gives a steady voltage that you choose. Light an LED, then turn the voltage up.

## complete

The supply held its voltage steady while you turned it up, and the LED got brighter. A USB supply gives 5 V, a wall adapter gives 6, 9 or 12 V, and the bench supply gives whatever you set. They do not run down like a battery.

## step:add-lamp

The **DC supply** powers the board with 5 V. Add a **resistor** and a **red LED**, one after the other, from the + rail to the − rail. Set the resistor to 470 Ω. Put the LED’s long leg by the resistor. Press **Run**.

## step:turn-it-up

Select the **DC supply** and set its **Voltage** to 12 V. Press **Run**. The LED is brighter. A **USB supply** or a **6 V**, **9 V** or **12 V wall adapter** would give a fixed voltage instead, and the supply holds it steady.

## tip:turn-it-up

Select the **DC supply**, set **Voltage** to 12 V and press **Run**.

## hint:needs-resistor

Drag a **resistor** from the **Parts** drawer onto the board.

## hint:needs-led

Drag an **LED** from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:led-current

The LED’s current isn’t right. Is the resistor set to 470 Ω?

## hint:led-dark

The LED is dark. Is it the right way round, with the resistor in series?

## hint:led-too-bright

Too much current flows through the LED. Is the resistor set to 470 Ω, and the supply no higher than 12 V?

## hint:supply-voltage

Select the **DC supply** and set its **Voltage** to 12 V.

## hint:supply-low

The supply is still low. Set its **Voltage** to 12 V.

## hint:led-brighter

The LED’s current isn’t right. Is the resistor set to 470 Ω?

## hint:led-not-brighter

The LED isn’t brighter yet. Set the supply’s **Voltage** to 12 V.

## deeper:ohms-law

The resistor gets the supply voltage minus the LED’s 2 V. On 5 V that is 3 V, so 3 ÷ 470 gives about 6 mA. On 12 V it is 10 ÷ 470, about 21 mA, so the LED is brighter.
