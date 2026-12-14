<!-- Lesson. Words only: the circuit is in the JSON. -->

## title

Drawing text and shapes in Python

## summary

Write words, lines and numbers on a screen, and change them as the Program runs.

## overview

MicroPython's screen library draws into the frame buffer for you. Each call takes the place to draw as two numbers: first **across**, then **down**.

- `screen.text("Hi", x, y)` writes words. Each letter is 8 pixels wide and 8 pixels tall.
- `screen.hline(x, y, length, 1)` draws a flat line.
- `screen.rect(x, y, width, height, 1)` draws a box, and `fill_rect` fills it in.
- `screen.fill(0)` wipes every pixel off.

A screen that changes is drawn again and again. Each time round the loop, the Program wipes the frame buffer, draws the new picture and shows it.

## components

- **Pico-style board**: across the middle of the breadboard.
- **OLED screen**: wired to GP4 and GP5 for I2C, and to 3.3 V and GND.

## circuit

Press **Run**. The screen shows a heading, a line under it and a number that counts up.

Press **Open on the Bench** and select the board. Then use the value chips in its Program:

- Move the number **across** and **down** the screen.
- Change the **pause** to make it count faster or slower.

Now take out `screen.fill(0)`. The old numbers are never wiped, so the new ones are drawn on top of them.

## maths

Each letter is 8 pixels wide, and the screen is 128 pixels across. So one line holds 16 letters:

$$ 128 / 8 = 16 $$

The screen is 64 pixels down, so it holds 64 / 8 = 8 lines of text.

With a pause of 500 ms, the count goes up twice each second.
