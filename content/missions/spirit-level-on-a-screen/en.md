<!-- Mission 147. Words only: the circuit and checks are in spirit-level-on-a-screen.json. -->

## title

Spirit level on a screen

## summary

A carpenter wants a spirit level that shows the angle as a number. Read the tilt from a motion sensor and draw the bubble on an OLED.

## complete

Your spirit level works. Phones do the same: a tiny accelerometer feels which way gravity pulls, and the angle comes from how gravity is shared between its axes.

## step:add-imu

The board’s Program reads a motion sensor and draws a spirit level. Select the board to read it.

Add the **MPU6050 motion sensor**. Wire **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## step:add-screen

Now add the **OLED screen** on the same two bus wires: an I2C bus can carry many parts, each at its own address. Wire **GND** to **GND**, **VCC** to **5V**, **SCL** to **A5** and **SDA** to **A4**.

## step:level

Press **Run**. The sensor lies flat, so the screen says **LEVEL** with the bubble in the middle.

## step:tilt

Now tip the shelf: select the motion sensor and set its **Roll (side tilt)** to **10°**. The screen shows **Roll 10** and the bubble runs to the high side.

## tip:level

Press **Run** and watch the OLED.

## tip:tilt

Press **Run**, then select the motion sensor and set **Roll (side tilt)** to 10.

## hint:needs-imu

Drag an **MPU6050 motion sensor** from the **Parts** drawer.

## hint:imu-not-wired

The motion sensor needs four wires: **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## hint:screen-not-wired

The screen needs four wires: **GND** to **GND**, **VCC** to **5V**, **SCL** to **A5** and **SDA** to **A4**.

## hint:not-level

The screen doesn’t say LEVEL yet. Check that **SDA** and **SCL** go to the same Pins on both parts, and that the sensor’s **Roll** and **Pitch** are 0.

## hint:not-tilted

The screen doesn’t show Roll 10 yet. Keep it running, select the motion sensor and set **Roll (side tilt)** to 10.

## deeper:gravity

Lying flat, the accelerometer feels all of gravity on its Z axis. Tip it by an angle and gravity is shared: Y gets the sine of the angle and Z the cosine. So Y divided by g (9.81 m/s²) is the sine of the angle, and the Program turns that back into degrees with an arcsine.

## deeper:two-addresses

The MPU6050 answers at 0x68 and the OLED at 0x3C, so both share SDA and SCL. A second MPU6050 would need its **AD0** pin tied high, to answer at 0x69 instead.
