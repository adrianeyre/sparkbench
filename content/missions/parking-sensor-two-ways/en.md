<!-- Mission 336. Words only: the circuit and checks are in parking-sensor-two-ways.json. -->

## title

Parking sensor, two ways

## summary

A garage needs a light that warns when the car is close to the wall. Try two distance sensors: a laser one and an infrared one.

## complete

Both sensors see the wall. The laser sensor times how long its light takes to come back, so it gives millimetres straight away. The IR sensor measures the angle of its reflected spot, so its voltage follows a curve, and very close it reads like far away.

## step:add-laser

The board has a Program that reads two distance sensors. Select the board to read it.

Add the **VL53L0X laser distance sensor**. Wire **VIN** to the board’s **5V** pin, **GND** to −, **SDA** to **A4** and **SCL** to **A5**. Press **Run**, select the laser sensor and set its **Obstacle distance** to **150 mm**. The red LED lights.

## step:add-ir

Now add the **GP2Y0A21 IR distance sensor**. Wire **VCC** to **5V**, **GND** to − and **Vo** to **A0**. Press **Run**, select it and set its **Obstacle distance** to **15 cm**. The yellow LED lights.

## step:too-close

Now the car rolls right up to the wall. Set the IR sensor’s **Obstacle distance** to **2 cm**. The yellow LED goes out, even though the wall is closer! Watch the voltage in the **Serial monitor**: it fell again.

## tip:too-close

Keep it running, select the IR distance sensor and set **Obstacle distance** to 2 cm.

## hint:needs-laser

Drag a **VL53L0X laser distance sensor** from the **Parts** drawer.

## hint:short-circuit

Something joins + straight to −. Check each wire on the rails.

## hint:laser-not-wired

The laser sensor needs four wires: **VIN** to **5V**, **GND** to −, **SDA** to **A4** and **SCL** to **A5**.

## hint:laser-silent

The board can’t find the laser sensor. Check **SDA** goes to **A4** and **SCL** to **A5**, then press **Run** again.

## hint:laser-led-dark

The red LED is off. Select the laser sensor and set **Obstacle distance** to 150 mm while it runs.

## hint:needs-ir

Drag a **GP2Y0A21 IR distance sensor** from the **Parts** drawer.

## hint:ir-not-wired

The IR sensor needs **VCC** on the board’s **5V** pin and **GND** on −.

## hint:ir-not-on-a0

Wire the IR sensor’s **Vo** to **A0**, so the board can read its voltage.

## hint:ir-led-dark

The yellow LED is off. Select the IR sensor and set **Obstacle distance** to 15 cm while it runs.

## hint:ir-still-lit

The yellow LED is still on. Set the IR sensor’s **Obstacle distance** right down to 2 cm.

## deeper:time-of-flight

Light travels 30 cm in a billionth of a second. The VL53L0X sends out pulses of invisible laser light and counts how long they take to come back, very finely. That is why it is called a time-of-flight sensor.

## deeper:ir-curve

The GP2Y0A21 shines an IR spot and looks at it through a lens. The closer the wall, the further the spot lands along its detector. Closer than about 7 cm the spot goes past the end, so the voltage falls again. Mount it so nothing can get that close.
