<!-- Mission 199. Words only: the circuit and checks are in water-tester.json. -->

## title

Is the pond water healthy?

## summary

Test the school pond. Three probes go in the water: one for acid or alkali (pH), one for what is dissolved in it (TDS) and one for how cloudy it is.

## complete

The water tester works. Fish like a pH between 6.5 and 8, not too much dissolved in the water, and water clear enough for plants to get light.

## step:add-ph

The board has a **C** Program loaded. Select it to read it.

Add the **pH probe and board**. Wire **V+** to **5V**, **G** to **GND** and **PO** to **A0**.

## step:add-tds

Add the **TDS sensor**. Wire **+** to **5V**, **−** to **GND** and **A** to **A1**.

## step:add-turbidity

Add the **turbidity sensor**. Wire **VCC** to **5V**, **GND** to **GND** and **OUT** to **A2**. Press **Run** and open the **Serial monitor**. Then select each probe and change the water.

## hint:needs-ph

Drag a **pH probe and board** from the **Parts** drawer.

## hint:ph-not-wired

Wire the pH board’s **PO** (its voltage out) to **A0**.

## hint:needs-tds

Drag a **TDS sensor** from the **Parts** drawer.

## hint:tds-not-wired

Wire the TDS board’s **A** to **A1**.

## hint:needs-turbidity

Drag a **Turbidity sensor** from the **Parts** drawer.

## hint:turbidity-not-powered

Wire the turbidity sensor’s **VCC** to **5V** and **GND** to **GND**.

## hint:ph-not-powered

Wire the pH board’s **V+** to **5V** and **G** to **GND**.

## hint:tds-not-powered

Wire the TDS board’s **+** to **5V** and **−** to **GND**.

## hint:turbidity-not-wired

Wire the turbidity sensor’s **OUT** to **A2**.

## hint:no-readings

Press **Run** and open the **Serial monitor**.

## deeper:ph

pH 7 is neutral. Lower is acid, like lemon juice; higher is alkaline, like soap. The probe makes a tiny voltage, and its board turns it into 2.5 V at pH 7, rising as the water gets more acid.

## deeper:tds

TDS counts what is dissolved in the water, in parts per million. Dissolved salts help water carry electricity, so the probe measures how well it conducts.
