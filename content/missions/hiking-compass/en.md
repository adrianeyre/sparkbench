<!-- Mission 338. Words only: the circuit and checks are in hiking-compass.json. -->

## title

Hiking compass

## summary

A walker wants a compass that only points the way when it is held flat. Add an accelerometer to check that it is level, then a compass chip.

## complete

Your compass works. The QMC5883L measures the Earth’s weak magnetic field along three axes, and the heading comes from how it is shared between them. Tilt it and that sharing changes, so the ADXL345 checks it is level first.

## step:add-accel

The board has a Program that reads an accelerometer and a compass. Select the board to read it.

Add the **ADXL345 accelerometer**. Wire **VCC** to the board’s **5V** pin, **GND** to −, **SDA** to **A4** and **SCL** to **A5**. Press **Run**: it lies flat, so the green LED lights.

## step:add-compass

Now add the **QMC5883L compass** on the same two I2C wires. Wire **VCC** to **5V**, **GND** to −, **SDA** to **A4** and **SCL** to **A5**. Press **Run**, select the compass and set its **Heading (from north)** to **270°**: west. The **Serial monitor** shows **Heading 270**, and the red LED stays dark.

## step:face-north

Now turn to face north: set the **Heading (from north)** to **0°**. It is level and facing north, so the red LED lights too.

## step:tilt

Now tip it: select the accelerometer and set its **Roll (side tilt)** to **20°**. Both LEDs go out. A tilted compass can’t be trusted, so the Program doesn’t show north.

## tip:face-north

Select the compass and set **Heading (from north)** to 0.

## tip:tilt

Select the accelerometer and set **Roll (side tilt)** to 20.

## hint:needs-accel

Drag an **ADXL345 accelerometer** from the **Parts** drawer.

## hint:short-circuit

Something joins + straight to −. Check each wire on the rails.

## hint:accel-not-wired

The accelerometer needs four wires: **VCC** to **5V**, **GND** to −, **SDA** to **A4** and **SCL** to **A5**.

## hint:not-level

The green LED is off. Check the accelerometer’s wires, and that its **Roll** and **Pitch** are 0.

## hint:needs-compass

Drag a **QMC5883L compass** from the **Parts** drawer.

## hint:compass-not-wired

The compass needs four wires: **VCC** to **5V**, **GND** to −, **SDA** to **A4** and **SCL** to **A5**.

## hint:not-west

The Serial monitor doesn’t show Heading 270 yet. Select the compass and set **Heading (from north)** to 270 while it runs.

## hint:north-while-west

The red LED is on, but the compass faces west. Set its **Heading (from north)** to 270.

## hint:not-north

The red LED is off. Set the compass’s **Heading (from north)** to 0, and keep the accelerometer flat.

## hint:still-level

The green LED is still on. Select the accelerometer and set **Roll (side tilt)** to 20.

## hint:north-while-tilted

The red LED is still on. Tip the accelerometer by setting **Roll (side tilt)** to 20.

## deeper:two-chips-one-bus

The compass answers at address 0x0D and the accelerometer at 0x53, so they share SDA and SCL. Real phones put both in one chip and use the tilt to correct the heading, instead of just refusing it.

## deeper:magnetic-north

A compass finds magnetic north, which is not quite the North Pole. The difference is called declination. In London it is about 1°, but in parts of Canada it is more than 15°.
