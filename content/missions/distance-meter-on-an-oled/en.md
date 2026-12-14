<!-- Mission 139. Words only: the circuit and checks are in distance-meter-on-an-oled.json. -->

## title

Distance meter on an OLED

## summary

Help a driver park in a tight garage: an ultrasonic sensor measures the gap to the wall, and an OLED shows it in centimetres.

## complete

Your parking helper works. Real parking sensors use the same trick: time an echo, then turn that time into a distance.

## step:add-sensor

The board’s **Python** Program sends a short beep of sound, then times how long its echo takes. Select the board to read it.

Add the **ultrasonic sensor**. Wire **VCC** to **3V3**, **Trig** to **GP2**, **Echo** to **GP3** and **GND** to **GND**.

## step:add-screen

Now add the **OLED screen**. Wire **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**.

## step:park

Press **Run**. The screen shows 100 cm. Now drive closer: select the sensor and set its **Distance** to **20 cm**. The number and the bar follow.

## tip:park

Press **Run**, then select the sensor and set **Distance** to 20 cm.

## hint:needs-sensor

Drag an **ultrasonic sensor** from the **Parts** drawer.

## hint:sensor-not-wired

The sensor needs four wires: **VCC** to **3V3**, **Trig** to **GP2**, **Echo** to **GP3** and **GND** to **GND**.

## hint:screen-not-wired

The screen needs four wires: **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**.

## hint:not-closer

The screen doesn’t show 20 cm yet. Keep it running, select the sensor and set **Distance** to 20.

## deeper:echo

Sound travels about 343 metres a second, or 0.0343 cm a microsecond. It goes to the wall and back, so each centimetre of gap adds about 2 ÷ 0.0343 ≈ 58 microseconds. That is why the Program divides by 58.

## deeper:five-volts

The common HC-SR04 sensor needs 5 V, and its Echo would then be 5 V too: too much for a Pico Pin. Use a 3.3 V sensor, or a divider or level shifter on Echo.
