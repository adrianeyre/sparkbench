<!-- Mission 202. Words only: the circuit and checks are in camera-night-light.json. -->

## title

Camera night light

## summary

An OV7670 camera is wired to the Pico, but the board can’t talk to it yet. Add the missing pull-up resistors, then make a light that comes on when the picture goes dark.

## complete

The camera sees. The board sets it up over two wires, like I2C, then reads each picture one byte at a time on eight data wires, adding up how bright it is.

## step:add-pullups

The **OV7670 camera** stands on the Bench, wired to the board. Select the board to read its **Python** Program.

The camera’s **SIOD** and **SIOC** lines need pull-up resistors, and it has none. Add a **4.7 kΩ resistor** from **GP4** to **3V3**, and another from **GP5** to **3V3**. Press **Run** and open the **Serial monitor**.

## step:go-dark

Select the camera and set its **Picture in front of the camera** to the **night** scene. The yellow LED lights.

## tip:go-dark

Select the camera and pick the night scene.

## hint:needs-camera

Drag an **OV7670 camera module** from the **Parts** drawer.

## hint:camera-not-wired

The camera’s **SIOD** goes to **GP4** and **SIOC** to **GP5**.

## hint:needs-pullups

Add two **4.7 kΩ resistors**: one from **GP4** to **3V3**, one from **GP5** to **3V3**.

## hint:no-picture

Press **Run** and open the **Serial monitor**. If an error says no camera was found, check the two pull-up resistors.

## hint:still-light

Select the camera and change its **Picture in front of the camera** to the night scene.

## deeper:pull-ups

On SIOD and SIOC, each part only ever pulls a line down to 0 V. A resistor to 3.3 V pulls it back up. With no resistor, the line never goes high, and the camera never hears the board.

## deeper:pixels

An 80 × 60 picture is 4,800 pixels. In YUV each pixel has a brightness byte and a colour byte, so the board reads 9,600 bytes for every picture.
