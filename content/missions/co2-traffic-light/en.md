<!-- Mission 189. Words only: the circuit and checks are in co2-traffic-light.json. -->

## title

CO₂ traffic light

## summary

Stale air makes a class sleepy. Build a traffic light that turns red when the CO₂ is too high, with an SCD40, then check it against an MH-Z19.

## complete

The class can see when to open a window. We breathe out carbon dioxide: in a closed room full of people it climbs from about 420 ppm outside to well over 1000.

## step:add-scd40

The board has a **C** Program and three LEDs: green on D11, amber on D12 and red on D13. Select the board to read it.

Add the **SCD40 CO₂ sensor**. Wire **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run**, select it and raise its **CO₂ level** to **1500 ppm**. After its next reading (every 5 seconds) the red LED lights.

## step:add-mhz19

Check it with a second sensor. Add the **MH-Z19 CO₂ sensor**: **Vin** to **5V**, **GND** to **GND** and **PWM** to **D2**. Its PWM pin gives the CO₂ level as the length of a pulse, which the board times with pulseIn. Press **Run**: the Serial monitor shows the MH-Z19 too. It reads 400 ppm for its first minute while it preheats.

## hint:needs-scd40

Drag an **SCD40 CO₂ sensor** from the **Parts** drawer.

## hint:scd40-not-wired

The SCD40 needs **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## hint:not-red

The red LED is off. Keep it running for more than 5 seconds, then set the SCD40’s **CO₂ level** above 1200 ppm.

## hint:needs-mhz19

Drag an **MH-Z19 CO₂ sensor** from the **Parts** drawer.

## hint:mhz19-not-wired

Wire the MH-Z19’s **Vin** to **5V**, **GND** to **GND** and **PWM** to **D2**.

## hint:no-mhz19

Press **Run** and open the **Serial monitor**: it needs about 2 seconds to time a pulse.

## deeper:two-ways

The MH-Z19 shines infrared light through a tube: CO₂ soaks up one colour of it, so less arrives at the far end. The SCD40 flashes light into a tiny chamber and listens with a microphone: CO₂ warms up and makes a faint sound.

## deeper:pwm

The MH-Z19’s PWM pin is high for 2 ms plus 1 ms for every 5 ppm, once a second. 400 ppm is 82 ms high; 2000 ppm is 402 ms.
