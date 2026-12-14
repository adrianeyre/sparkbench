<!-- Mission 197. Words only: the circuit and checks are in weather-station-wind-and-rain.json. -->

## title

Weather station with wind and rain

## summary

Build a weather station for the school garden. It counts the anemometer’s turns for the wind speed, the rain gauge’s tips for the rain, and reads the wind vane for the direction.

## complete

The weather station works. Two of its sensors are just switches: a magnet closes them as the cups spin or the bucket tips. The board counts the clicks. The vane is a resistor that changes as it turns.

## step:add-anemometer

The board has a **C** Program loaded. Select the board to read it.

Add the **cup anemometer**. Wire one of its wires to **D2** and the other to **GND**. Press **Run**, select it and set its **Wind speed** to **24 km/h**. Open the **Serial monitor**.

## step:add-rain-gauge

Add the **tipping-bucket rain gauge**. Wire one wire to **D3** and the other to **GND**. Press **Run** and set its **Rainfall** to **300 mm/h**: a cloudburst! Each tip of its little bucket is 0.2794 mm of rain.

## step:add-vane

A **10 kΩ resistor** joins **A0** to **5V**. Add the **wind vane**. Wire one wire to **A0** and the other to **GND**. Press **Run** and turn its **Wind direction** to **90°** (east).

## hint:needs-anemometer

Drag a **Cup anemometer** from the **Parts** drawer.

## hint:anemometer-not-wired

Wire one of the anemometer’s wires to **D2** and the other to **GND**.

## hint:no-wind

Press **Run**, then select the anemometer and set its **Wind speed**. The board counts for a second before it prints.

## hint:needs-gauge

Drag a **Tipping-bucket rain gauge** from the **Parts** drawer.

## hint:gauge-not-wired

Wire one of the gauge’s wires to **D3** and the other to **GND**.

## hint:no-rain

Press **Run**, then select the gauge and set its **Rainfall** to 300 mm/h, and wait a few seconds.

## hint:needs-vane

Drag a **Wind vane** from the **Parts** drawer.

## hint:vane-not-wired

Wire one of the vane’s wires to **A0** and the other to **GND**.

## hint:no-direction

Press **Run**, then select the vane and set its **Wind direction** to 90°.

## deeper:interrupts

The board counts clicks with an interrupt. Each time D2 falls, it stops what it is doing for a moment and adds one. So it never misses a click, even while it is printing.

## deeper:vane-ladder

Inside the vane are eight reed switches, each with its own resistor. The magnet on the tail closes one or two of them. So each of the 16 directions has its own resistance, and the board looks up the nearest one.
