<!-- Mission 26. Words only: the circuit and checks are in mix-a-colour.json. -->

## title

Mix a colour

## summary

An RGB LED has a red, a green and a blue LED inside. Light two of them to mix purple.

## complete

You mixed purple from red and blue. Each colour inside the RGB LED has its own resistor, so each gets a safe current. Screens mix every colour this way.

## step:add-red

The RGB LED has four legs. The long one is shared and goes to −. Add a **resistor** from the red wire to the **red** leg. Set its **Resistance** to 470 Ω. Press **Run**. The LED glows red.

## step:add-blue

Now add a second **resistor** from the red wire to the **blue** leg. Set it to 330 Ω. Press **Run**. Red and blue light together, and your eye sees purple.

## hint:needs-resistor

Drag a resistor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:red-not-fed

The resistor must join the red wire to the leg marked R. Hover over the legs to see their names.

## hint:red-current

The current through the red resistor isn’t right. Is it set to 470 Ω?

## hint:red-dim

Hardly any current flows to red. Check the resistor joins + to the red leg.

## hint:blue-not-fed

A resistor must join the red wire to the leg marked B.

## hint:blue-current

The current through the blue resistor isn’t right. Is it set to 330 Ω?

## hint:blue-dim

Hardly any current flows to blue. Check the resistor joins + to the blue leg.

## deeper:why-different-resistors

Blue needs about 3 V to light, red only about 2 V. With the same resistor, blue would get less current and look dimmer. A smaller resistor on blue (330 Ω) evens them out, so the mix looks purple rather than pink.
