<!-- Mission 154. Words only: the circuit and checks are in nixie-clock.json. -->

## title

Nixie clock

## summary

Build one digit of a nixie clock: the hours’ tens, which only ever shows 0, 1 or 2. The tube needs about 170 V, so a high-voltage module makes it from 12 V.

## complete

The digit glows orange and changes. Each number is a wire cathode inside the neon; a transistor that can stand off high voltage connects one at a time, and the anode resistor holds the glow to about 2 mA.

## step:add-supply

The board’s Program is loaded. Select the board to read it.

Add the **nixie high-voltage supply**. Wire its **VIN** to the **+** rail and **GND** to the **−** rail. Its **HV** Pin will be at 170 V: on a real bench, keep fingers off it.

## step:add-tube

Add the **nixie tube** and a **10 kΩ resistor** from the supply’s **HV** to the tube’s anode **A**. A neon glow, once struck, takes all the current it can get: the resistor sets it.

## step:add-drivers

Add three **MPSA42** transistors, one per cathode. Each one’s **collector** goes to a cathode (**0**, **1** and **2**) and its **emitter** to **−**. Each **base** takes a **10 kΩ resistor** from its board Pin: **D2**, **D3** and **D4**. The MPSA42 can stand 300 V on its collector; an ordinary small transistor can’t.

## step:run-it

Press **Run**. The supply takes a moment to start, then the 0 glows. Each second the next number lights: 0, 1, 2, as the clock would through a day.

## tip:run-it

Press **Run** and watch the tube.

## hint:needs-supply

Drag the **nixie high-voltage supply** from the **Parts** drawer.

## hint:supply-not-powered

The supply’s **VIN** goes to the **+** rail and its **GND** to the **−** rail.

## hint:needs-tube

Drag the **nixie tube** from the **Parts** drawer.

## hint:no-anode-resistor

Put a **10 kΩ resistor** between the supply’s **HV** and the tube’s **A**. Without it the glow would take too much current and wear the cathode out.

## hint:needs-transistors

Add three **MPSA42** transistors from the **Parts** drawer.

## hint:cathode-not-switched

Each transistor’s **collector** goes to one cathode: **0**, **1** and **2**.

## hint:emitter-not-grounded

Each transistor’s **emitter** goes to the **−** rail.

## hint:base-not-driven

Each transistor’s **base** needs a **10 kΩ resistor** from its board Pin: **D2**, **D3** and **D4**.

## hint:tube-dark

The 0 doesn’t glow. Is the anode resistor between **HV** and **A**, and is the 0 cathode’s transistor on **D2**?

## hint:tube-too-bright

Too much current flows through the glow. Check the anode resistor is **10 kΩ**.

## deeper:high-voltage

A nixie strikes at about 170 V, then burns at about 140 V. The difference, across the anode resistor, sets the current. 170 V DC can give a painful shock, which is why nixie clocks keep it inside their case.

## deeper:whole-clock

A full clock has six tubes and sixty cathodes. Real ones drive them with chips such as the K155ID1, made for nixies, and multiplex the tubes as you multiplexed the LED digits.
