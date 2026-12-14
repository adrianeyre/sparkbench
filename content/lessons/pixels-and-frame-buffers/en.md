<!-- Lesson. Words only: the circuit is in the JSON. -->

## title

Pixels and frame buffers

## summary

A screen is a grid of tiny dots. The board draws in memory first, then sends the picture.

## overview

The **OLED screen** is a grid of tiny dots called **pixels**. It is 128 pixels across and 64 pixels down. Each pixel is on or off.

The board does not draw on the screen straight away. It draws in a block of its own memory called the **frame buffer**. When the picture is ready, `screen.show()` sends the whole frame buffer to the screen at once.

So you never see half a picture. Leave out `show()`, and the screen stays blank.

A pixel's place is two numbers. The first counts **across** from the left edge. The second counts **down** from the top. The top left pixel is (0, 0).

## components

- **Pico-style board**: across the middle of the breadboard.
- **OLED screen**: wired to the board's I2C pins, GP4 and GP5, and to 3.3 V and GND.

## circuit

Press **Run**. The screen shows a filled box and one dot.

Press **Open on the Bench**, then select the board to see its Program. The values with a dashed outline are **value chips**. Click one to change it with a slider or a choice.

- Change the box's **width** and watch it grow.
- Move the dot **across** the screen.
- Change the **background** from `0` to `1`. Every pixel turns on first, so the box vanishes into the light. Change the box's last `1` to `0` to draw it dark instead.

## maths

The screen has 128 × 64 = 8192 pixels.

Each pixel is on or off, so it needs one bit. Eight bits make a byte, so the frame buffer is 1024 bytes:

$$ 8192 / 8 = 1024 $$

The Pico-style board has 264 kB of memory, so this frame buffer fits with lots to spare.
