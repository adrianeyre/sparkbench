<!-- Mission 401. Words only: the circuit and checks are in references-and-inverters.json. -->

## title

A steady 2.5 V and a negative 5 V

## summary

A TL431 makes a reference voltage that stays put. An ICL7660 makes a negative supply from a positive one.

## complete

The TL431 holds 2.5 V however the supply changes, so you can measure other voltages against it. The ICL7660 pumps charge between two capacitors to make −5 V from +5 V.

## step:add-tl431

Add the **adjustable shunt reference (TL431)**. Its legs are REF, A and K. Join REF and K to the 470 Ω resistor, and A to −. Press **Run**.

## step:add-icl7660

Add the **voltage inverter (ICL7660)**. Pin 8 goes to +, pin 3 to −, and pin 5 to the 100 µF capacitor and the LED. Add a second 100 µF capacitor from pin 2 (+) to pin 4. Press **Run**: the LED lights from −5 V.

## hint:needs-tl431

Drag an adjustable shunt reference (TL431) from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:tl431-anode

The TL431’s middle leg (A) must go to the − rail.

## hint:not-two-and-a-half

The cathode is not at 2.5 V. Join REF (left) and K (right) together, to the 470 Ω resistor.

## hint:needs-icl7660

Drag a voltage inverter (ICL7660) from the **Parts** drawer.

## hint:icl-power

Pin 8 (V+) must go to the + rail.

## hint:led-dark

The LED stays dark. Check pins 2 and 4 hold the first capacitor and pin 5 goes to the LED.

## deeper:a-reference

A battery’s voltage falls as it runs down, but the TL431 still holds 2.5 V. With two resistors from K to REF and REF to A it can hold any voltage from 2.5 V to 36 V:

$$ V = 2.5 V × (1 + R_1 / R_2) $$
