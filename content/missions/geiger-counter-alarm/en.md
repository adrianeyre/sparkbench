<!-- Mission 203. Words only: the circuit and checks are in geiger-counter-alarm.json. -->

## title

Radiation alarm

## summary

Count the clicks of a Geiger counter, turn them into a dose, and light a warning LED when it is far above the background.

## complete

The radiation alarm works. Each click is one particle passing through the tube. Clicks come at random, so the board counts for five seconds and works out the rate.

## step:add-counter

The board has a **C** Program and a red warning LED on D13. Select the board to read it.

Add the **Geiger counter**. Wire **5V** to **5V**, **GND** to **GND** and **VIN** (its pulse output) to **D2**. Press **Run**, select it and raise its **Radiation level** to **2 µSv/h**. Wait five seconds.

## step:back-to-background

Take the source away: set the **Radiation level** back to **0.1 µSv/h**, the background all around us. After the next reading the LED goes out.

## tip:back-to-background

Select the Geiger counter and lower its **Radiation level**.

## hint:needs-counter

Drag a **Geiger counter** from the **Parts** drawer.

## hint:counter-not-powered

Wire the counter’s **5V** to **5V** and **GND** to **GND**.

## hint:counter-not-wired

Wire the counter’s **VIN** (its pulse output) to **D2**.

## hint:no-counts

Press **Run** and wait five seconds for the first reading.

## hint:no-alarm

Select the Geiger counter and raise its **Radiation level** above 1 µSv/h, then wait five seconds.

## hint:still-high

Lower the **Radiation level** to 0.1 µSv/h and wait five seconds for the next reading.

## deeper:background

Radiation is all around us, from rocks, the air and space. The background is about 0.1 µSv/h, which this tube counts as about 15 clicks a minute.
