<!-- Mission 109. Words only: the circuit and checks are in ultrasonic-parking-sensor.json. -->

## title

Parking sensor

## summary

Light a warning LED when something comes close, with an ultrasonic sensor and the Mega-style board.

## complete

The board timed an echo and worked out a distance. Cars, robots and tap-free taps all sense the world this way.

## step:add-sensor

The **Mega-style board** sits behind the breadboard. Its Program sends a ping from pin 9 and times the echo on pin 10.

Add an **ultrasonic sensor**. Wire **VCC** to **5V**, **Trig** to **D9**, **Echo** to **D10** and **GND** to **GND**.

## step:add-led

Add a **resistor** and an **LED** on the lower half. Wire them from **D13** to **GND**.

## step:come-close

Press **Run**. Select the sensor and bring the obstacle close: set **Obstacle distance** to 10 cm. The LED lights.

## tip:come-close

Press **Run**, then move the obstacle close to the sensor.

## step:move-away

Now move it away, past 30 cm. The LED goes dark.

## tip:move-away

Move the obstacle far from the sensor.

## hint:sensor-not-wired

The sensor needs four wires: **VCC** to **5V**, **Trig** to **D9**, **Echo** to **D10**, and **GND** to **GND**.

## hint:led-not-wired

The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.

## hint:bring-it-close

Bring the obstacle closer than 30 cm while it runs.

## hint:move-it-away

Move the obstacle further than 30 cm away.

## deeper:echo

Sound travels about 343 metres a second. The ping goes out and back, so each centimetre away adds about 58 microseconds to the echo. That is why the Program divides by 58.
