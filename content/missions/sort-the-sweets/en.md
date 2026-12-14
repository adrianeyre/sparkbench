<!-- Mission 116. Words only: the circuit and checks are in sort-the-sweets.json. -->

## title

Sort the sweets by colour

## summary

A sweet factory mixes red, green, blue and yellow sweets. Build the sorting machine: a colour sensor reads each sweet, and a servo turns the chute to its bin.

## complete

Your sorting machine works. Real factories sort sweets, coffee beans and recycling the same way: a colour sensor looks, and a motor sends each one to the right place.

## step:add-sensor

Sweets roll onto a tray, one at a time. The **Uno-style board** has the sorting Program loaded: select it to read it.

First give the machine an eye. Add a **TCS34725 colour sensor** to the breadboard. Wire its **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## step:add-chute

Now the chute. Add a **servo** on the lower half: it turns the chute to the bin for each colour. Wire its **V+** to the sensor's **VIN** column, its **GND** to the sensor's **GND** column, and its signal wire to **D9**.

## step:red-sweet

Press **Run** and open the **Serial monitor**. The tray is empty. Now drop in a red sweet: select the colour sensor and press **Red**. The board names it and turns the chute to the red bin.

## tip:red-sweet

Press **Run**, select the colour sensor and press **Red**.

## step:more-sweets

Next comes a yellow sweet, then a green one. Press **Yellow**, wait for the chute to turn, then press **Green**.

## tip:more-sweets

Select the colour sensor and press **Yellow**, then **Green**.

## hint:sensor-not-wired

The colour sensor needs four wires: **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Check SDA and SCL are not swapped.

## hint:chute-not-wired

The servo's **V+** must share 5 V with the sensor's **VIN**, its **GND** must reach **GND**, and its signal wire must go to **D9**.

## hint:not-red

Keep it running, select the colour sensor and press **Red**. If the Serial monitor says there is no colour sensor, check its four wires.

## hint:not-yellow

Select the colour sensor and press **Yellow**, and keep it running.

## hint:not-green

Now press **Green** and keep it running.

## deeper:colour-share

The sensor counts red, green and blue light. The Program adds them up and asks which colour is most of the total. A red sweet sends back mostly red light. A yellow one sends back red and green but hardly any blue.

## deeper:white-led

A white LED on the sensor lights the sweet, so it reads the same in a dark factory. Hold the LED pin low and the LED goes out: then only the room light shows the colour.
