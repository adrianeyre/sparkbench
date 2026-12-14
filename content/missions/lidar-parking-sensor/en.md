<!-- Mission 179. Words only: the circuit and checks are in lidar-parking-sensor.json. -->

## title

Lidar parking sensor

## summary

Stop the car before it hits the garage wall. A TF-Luna lidar times flashes of infrared light to measure how far away the car is, and a red LED says stop.

## complete

The car parks safely. Self-driving cars and robot vacuum cleaners use lidar the same way: it times how long light takes to bounce back, to the nearest centimetre.

## step:add-lidar

The board has a **C** Program, a red **stop** LED on D13, and two 4.7 kΩ resistors that pull **A4** and **A5** up to 3.3 V: the TF-Luna has none of its own.

Add the **TF-Luna lidar**. Wire **VCC** to **5V** and **GND** to **GND**. On I2C its **RXD** pin is SDA, so wire it to **A4**, and **TXD** is SCL, so wire it to **A5**. Wire **CONFIG** to **GND** too: that tells it to talk I2C, not serial. Press **Run** and open the **Serial monitor**.

## step:park

Drive the car in: select the lidar and lower its **Obstacle distance** to **20 cm**. The red LED says stop.

## tip:park

Keep it running and set the lidar’s **Obstacle distance** to 20.

## hint:needs-lidar

Drag a **TF-Luna lidar** from the **Parts** drawer.

## hint:lidar-not-wired

The lidar needs **VCC** to **5V**, **GND** to **GND**, **RXD** (SDA) to **A4** and **TXD** (SCL) to **A5**.

## hint:config-not-grounded

Wire the lidar’s **CONFIG** pin to **GND**. Left open, the TF-Luna sends its readings on a serial port instead of answering on I2C.

## hint:no-distance

The Serial monitor doesn’t show a distance yet. Check the wiring, ground **CONFIG**, and press **Run**.

## hint:no-stop

The stop LED is off. Keep it running and set the lidar’s **Obstacle distance** below 30 cm.

## deeper:time-of-flight

Light travels 30 cm in a billionth of a second. The TF-Luna doesn’t time one flash: it flickers its infrared light and measures how far behind the flicker the reflection comes back.

## deeper:two-ways

The TF-Luna can talk two ways. With CONFIG open it sends a 9-byte frame on TXD 100 times a second, at 115200 baud. With CONFIG on GND its two pins become an I2C bus at address 0x10.
