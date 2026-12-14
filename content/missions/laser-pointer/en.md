<!-- Mission 362. Words only: the circuit and checks are in laser-pointer.json. -->

## title

Laser pointer

## summary

A teacher’s laser pointer only glows dimly. Give its 650 nm laser diode just enough current to lase, without burning it out.

## complete

The pointer shines. Below about 20 mA a laser diode only glows like a dim LED. Above it, light bouncing inside the chip builds into a beam. 220 Ω from 9 V gives about 30 mA: past the threshold, but well under the 40 mA that kills it.

## step:add-laser

Add the **laser diode**: **COM** to the 1 kΩ resistor and **LD** to −. Leave **PD** free. Press **Run**: only about 7 mA flows, and it glows dimly like an LED.

## step:past-threshold

Set the resistor to **220 Ω**. Now about 30 mA flows: past the threshold, and a bright beam shines.

## tip:past-threshold

Select the 1 kΩ resistor and set its **Resistance** to 220 Ω.

## hint:needs-laser

Drag a **Laser diode** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:ld-not-on-minus

The laser’s **LD** leg must reach the blue − rail.

## hint:no-glow

The laser’s current should be about 7 mA. Check **COM** goes to the resistor and **LD** to −.

## hint:no-beam

The laser’s current should be about 30 mA. Set the resistor to 220 Ω.

## deeper:threshold

Inside the chip, light bounces between two mirror-flat ends. Each pass it gains a little; below the threshold current it loses more than it gains. Past it, the light builds into one colour, all in step: a laser.

## deeper:monitor-photodiode

The **PD** leg is a tiny photodiode behind the laser. Its current follows the beam, so a driver chip can hold the power steady as the laser warms up.
