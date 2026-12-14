<!-- Mission 180. Words only: the circuit and checks are in sunshine-meter.json. -->

## title

Sunshine meter

## summary

Is it a good day for a picnic, and will you need sun cream? Measure the light two ways, in lux, and the sun’s ultraviolet as a UV index.

## complete

Your sunshine meter works. Weather stations measure both: lux tells you how bright it looks to your eyes, but sunburn comes from ultraviolet, which you can’t see at all.

## step:add-tsl2561

The board has a **C** Program and a red **sun cream** LED on D13. Select the board to read it.

Add the **TSL2561 light sensor**. It runs on 3.3 V only: wire **VCC** to **3V3**, not 5V. Wire **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run** and open the **Serial monitor**.

## step:add-veml7700

Add a second opinion: the **VEML7700 light sensor**, on the same two wires. It has its own regulator, so wire **VIN** to **5V**. Wire **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run**: both readings are in the Serial monitor.

## step:add-uv

Add the **GUVA-S12SD UV sensor**. Wire **VCC** to **5V**, **GND** to **GND** and **OUT** to **A0**. Press **Run**, select it and raise its **UV index** to **7**: the sun cream LED lights.

## hint:needs-tsl2561

Drag a **TSL2561 light sensor** from the **Parts** drawer.

## hint:tsl2561-not-wired

The TSL2561 needs **VCC** to **3V3**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## hint:no-tsl2561

Press **Run** and open the **Serial monitor**.

## hint:needs-veml7700

Drag a **VEML7700 light sensor** from the **Parts** drawer.

## hint:veml7700-not-wired

The VEML7700 needs **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## hint:no-veml7700

Press **Run** and open the **Serial monitor**.

## hint:needs-uv

Drag a **GUVA-S12SD UV sensor** from the **Parts** drawer.

## hint:uv-not-wired

The UV sensor needs **VCC** to **5V**, **GND** to **GND** and **OUT** to **A0**.

## hint:no-suncream

The sun cream LED is off. Keep it running, select the UV sensor and set its **UV index** to 7.

## deeper:addresses

The TSL2561 answers at address 0x39 and the VEML7700 at 0x10, so they share SDA and SCL. A second TSL2561 could go at 0x29 or 0x49, chosen by its ADDR pin.

## deeper:uv-index

The UV index goes from 0 at night to about 8 on a British summer’s day, and over 11 near the equator. At 3 and above you need sun cream; at 6 and above, a hat and shade at midday too.
