<!-- Mission 62. Words only: the circuit and checks are in is-the-room-stuffy.json. -->

## title

Is the room stuffy?

## summary

A classroom gets sleepy after lunch: thirty people breathing in a closed room. Build a meter that turns red when it is time to open a window.

## complete

The classroom has its air meter. The MQ-135 cannot count carbon dioxide molecules: its heated bead conducts better as the air fills with gases people breathe out, and the Program turns that into an estimate in parts per million.

## step:add-sensor

The board already has its Program and two LEDs: green for fresh air, red for stuffy. It needs a nose. Add the **air-quality sensor (MQ-135)**: **VCC** to the board’s **5V** pin, **GND** to −, and **AO** to **A0**.

## step:fresh-air

Press **Run** and open the **Serial monitor**. The sensor’s heater needs 20 seconds to warm up, so the Program waits. Then it reads about 400 ppm, the air outside, and the green LED lights.

## step:stuffy

Lunch is over and the windows are shut. Select the sensor and raise its **Gas** to **2000 ppm**: the reading climbs, the red LED lights and the Program asks you to open a window.

## tip:fresh-air

Press **Run** and wait 20 seconds for the warm-up.

## tip:stuffy

Select the sensor and set its **Gas** to 2000 ppm while it runs.

## hint:needs-sensor

Drag an **air-quality sensor (MQ-135)** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:sensor-vcc-not-on-5v

The sensor’s **VCC** needs the board’s **5V** pin: its heater needs 5 V and about 150 mA.

## hint:sensor-gnd-not-on-minus

The sensor’s **GND** must reach the blue − rail.

## hint:sensor-ao-not-on-a0

The sensor’s **AO** must reach **A0**: that is the pin the Program reads.

## hint:not-warm

The Serial monitor doesn’t say **Fresh** yet. Keep it running: the warm-up takes 20 seconds.

## hint:green-not-lit

The green LED isn’t lit. Check that the sensor’s **Gas** is back at 400 ppm, and that **AO** is on **A0**.

## hint:not-stuffy

The Program doesn’t say **Stuffy** yet. Select the sensor and set its **Gas** to 2000 ppm while it runs.

## hint:red-not-lit

The red LED isn’t lit. Raise the sensor’s **Gas** above 1000 ppm.

## deeper:parts-per-million

Parts per million (ppm) counts molecules: 1000 ppm of carbon dioxide means 1 in every 1000 molecules of air. Outdoor air has about 420 ppm. Above about 1000 ppm people feel drowsy and find it harder to think, which is why classrooms and offices try to stay below it.

## deeper:the-formula

The Program first finds the sensor’s resistance from the reading, using the 10 kΩ load resistor on the module. Then it compares that with the resistance in clean air, RZERO, and uses a curve from the datasheet: the resistance falls as a power of the gas level. A real meter is calibrated by running it outside, in fresh air, and setting RZERO to what it reads.
