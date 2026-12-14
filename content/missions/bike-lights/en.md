<!-- Mission 363. Words only: the circuit and checks are in bike-lights.json. -->

## title

Bike lights

## summary

A bike needs a blinking red rear light and a bright white headlight. Build both: a flashing LED that blinks on its own, and a 1 W power LED.

## complete

The bike is lit. The flashing LED’s own chip blinks it, so it needs no board. The power LED takes 350 mA, so its resistor must be a 5 W one: a small 0.25 W resistor would burn.

## step:add-rear

Add the **flashing LED** for the rear light: its anode (long leg) to the 330 Ω resistor and its cathode to −. Press **Run**: it blinks about twice a second.

## step:add-front

Add the **power LED** for the headlight: **+** to the power resistor and **−** to −. Then set the **power resistor** to 18 Ω. Press **Run**: about 300 mA lights it bright white.

## hint:needs-flasher

Drag a **Flashing LED** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:flasher-backwards

The flashing LED’s cathode (short leg) must reach the blue − rail.

## hint:flasher-dark

The flashing LED isn’t lighting. Check its long leg goes to the 330 Ω resistor.

## hint:needs-star

Drag a **Power LED on a star** from the **Parts** drawer onto the breadboard.

## hint:star-backwards

The power LED’s **−** pad must reach the blue − rail.

## hint:star-current

The power LED should take about 300 mA. Set the **power resistor** to 18 Ω and join it from + to the LED’s **+** pad.

## deeper:flasher-chip

Look closely at a flashing LED and you can see a second, tiny chip beside the LED’s own. It is an oscillator: it turns the LED on and off with no parts outside.

## deeper:power-resistor

The resistor drops about 6 V at 0.33 A: that is 2 W of heat. A normal resistor is rated 0.25 W and would scorch, so the power LED gets a 5 W one.
