<!-- Mission 182. Words only: the circuit and checks are in which-way-is-up.json. -->

## title

Which way is up?

## summary

A drone has to know which way is up, and which way it faces. Try three sensors that find out in three different ways: an ADXL335, an MPU9250 and a BNO055.

## complete

All three know which way is up. The ADXL335 just gives voltages, the MPU9250 gives raw readings for the board to work on, and the BNO055 does all the maths itself.

## step:add-adxl335

The board has a **C** Program and a red **upside-down** LED on D13. Select the board to read it.

Add the **ADXL335 accelerometer**. Wire **VCC** to **5V**, **GND** to **GND**, and **X**, **Y** and **Z** to **A0**, **A1** and **A2**. Press **Run**, select it and set its **Pull along Z** to **-1**: it is upside down, and the LED lights.

## step:add-mpu9250

The ADXL335 can’t tell which way it faces. Add the **MPU9250**: it has a compass inside. Wire **VCC** to **3V3**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run**: the Serial monitor shows its heading.

## step:add-bno055

Add the **BNO055** on the same two wires: **VIN** to **3V3**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run**, select it and turn its **Compass heading** to **90**: the Serial monitor shows **BNO055 heading: 90**.

## hint:needs-adxl335

Drag an **ADXL335 accelerometer** from the **Parts** drawer.

## hint:adxl335-not-wired

The ADXL335 needs **VCC** to **5V**, **GND** to **GND**, **X** to **A0**, **Y** to **A1** and **Z** to **A2**.

## hint:not-upside-down

The LED is off. Keep it running, select the ADXL335 and set **Pull along Z** to -1.

## hint:needs-mpu9250

Drag an **MPU9250** from the **Parts** drawer.

## hint:mpu9250-not-wired

The MPU9250 needs **VCC** to **3V3**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## hint:no-mpu9250

Press **Run** and open the **Serial monitor**.

## hint:needs-bno055

Drag a **BNO055** from the **Parts** drawer.

## hint:bno055-not-wired

The BNO055 needs **VIN** to **3V3**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## hint:no-bno055

The Serial monitor doesn’t show BNO055 heading: 90 yet. Keep it running and set the BNO055’s **Compass heading** to 90. It takes a moment to start.

## deeper:nine-axes

The MPU9250 and BNO055 are “9-axis”: three for the pull of gravity, three for turning, and three for the Earth’s magnetic field. Together they say which way is up and which way is north.

## deeper:fusion

The BNO055 has its own little processor that fuses all nine readings into one steady answer: heading, roll and pitch. With the MPU9250, the board has to do that maths itself.
