<!-- Mission 188. Words only: the circuit and checks are in thermal-camera-picture.json. -->

## title

Thermal camera picture

## summary

A rescue team wants to find warm people in the dark. Add an AMG8833 thermal camera and draw its heat picture on the OLED, then an MLX90614 to measure one spot exactly.

## complete

Your thermal camera works in the dark. Everything warm gives off infrared light, which our eyes can’t see but these sensors can.

## step:add-camera

The **OLED** is already on I2C, and the board has a **C** Program loaded. Select the board to read it.

Add the **AMG8833 thermal camera**. Wire **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run**: the warm spot shows as filled squares, with the hottest temperature beside it.

## step:add-spot

The camera’s pixels are coarse. Add an **MLX90614 infrared thermometer** on the same two wires: **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5**, **SDA** to **A4**. Press **Run**: the screen adds the exact temperature of one spot.

## hint:needs-camera

Drag an **AMG8833 thermal camera** from the **Parts** drawer.

## hint:camera-not-wired

The AMG8833 needs **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## hint:no-picture

No picture yet. Press **Run**. If there is an error under the code, check **SDA** and **SCL** are not swapped.

## hint:needs-mlx

Drag an **MLX90614 infrared thermometer** from the **Parts** drawer.

## hint:mlx-not-wired

Wire the MLX90614’s **SCL** to **A5** and **SDA** to **A4**, beside the others.

## hint:no-spot

Press **Run** again: the board looks for the MLX90614 when it starts.

## deeper:infrared

Everything gives off infrared light, and the warmer it is the more it gives. The AMG8833 has 64 tiny thermometers behind a lens, one for each pixel. The MLX90614 has just one, so it can be more exact.

## deeper:three-parts

The OLED (0x3C), the camera (0x69) and the thermometer (0x5A) all share the same two I2C wires. Each answers only to its own address.
