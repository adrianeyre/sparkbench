<!-- Mission 148. Words only: the circuit and checks are in clock-on-a-screen.json. -->

## title

Clock on a screen

## summary

A kitchen needs a clock. The board can count, but it forgets the time when the power goes. Add a real-time clock chip and a screen to show the time.

## complete

The kitchen has its clock. The DS1307 counts the seconds by itself, and its coin cell keeps it counting when the power is off. The board only asks it the time and draws it.

## step:add-rtc

The board has a Program that uses **RTClib**. Select the board to read it.

Add the **DS1307 real-time clock**. Wire **VCC** to the board’s **5V** pin and **GND** to −. Then wire **SDA** to **A4** and **SCL** to **A5**: these two wires are the I2C bus.

## step:add-screen

Add the **OLED screen (128×64)**. It shares the same two I2C wires: **SDA** to **A4** and **SCL** to **A5**. Wire **VCC** to **5V** and **GND** to −. Press **Run**: the screen shows the time and the date.

## hint:needs-rtc

Drag a **DS1307 real-time clock** from the **Parts** drawer.

## hint:short-circuit

Something joins + straight to −. Check each wire on the rails.

## hint:rtc-not-powered

The clock needs **VCC** on the board’s **5V** pin and **GND** on −.

## hint:rtc-not-on-i2c

Wire the clock’s **SDA** to **A4** and its **SCL** to **A5**. Those are the board’s I2C pins.

## hint:screen-blank

The screen is blank. Its **SDA** and **SCL** go to **A4** and **A5** too, the same as the clock’s. Check they are not swapped.

## deeper:two-on-one-bus

The clock and the screen share two wires. Each chip on I2C has its own address: the clock is 0x68 and the screen is 0x3C. The board says the address first, and only that chip answers.

## deeper:coin-cell

Select the clock and untick **Coin cell fitted**, then Run again. The clock lost its time, so it starts stopped. The Program sees that and sets it from the time the Program was built.
