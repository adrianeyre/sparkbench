<!-- Mission 123. Words only: the circuit and checks are in due-true-voltage.json. -->

## title

A true voltage from the Due-style board

## summary

The Due-style board has DAC pins that give a steady voltage instead of a PWM pulse.

## complete

DAC0 held a steady voltage. Most boards can only flick a pin on and off; the Due-style board's two DACs are what make it different.

## step:add-led

The **Due-style board** sits on the Bench. Its Program sets pin **DAC0** to its top level.

Put a **resistor** and an **LED** on the breadboard. Wire them from **DAC0** to **GND**.

## step:run

Press **Run**. The LED glows steadily: DAC0 sits at about 2.7 V all the time, not on and off.

## tip:run

Press **Run** and watch the LED.

## hint:led-not-wired

The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.

## hint:led-dark

Press **Run**. If the LED stays dark, check it runs from **DAC0** through the resistor to **GND**.

## hint:not-steady

DAC0 should sit near 2.7 V. Check the wire goes to **DAC0** and not to a D pin.

## deeper:range

The SAM3X8E's DACs cannot reach 0 V or 3.3 V. Their output runs from 1/6 to 5/6 of 3.3 V: about 0.55 V to 2.75 V. That is why the LED never goes fully dark on a DAC pin set to 0.
