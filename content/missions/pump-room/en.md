<!-- Mission 183. Words only: the circuit and checks are in pump-room.json. -->

## title

Pump room

## summary

Look after a farm’s water pump: measure how full the tank is with a waterproof JSN-SR04T, how fast the pump spins with a slotted speed sensor, and how much current it takes with an INA226.

## complete

The pump room is under control. Real pump controllers watch the same three things: a pump spinning fast but taking little current has run dry, and that wrecks it.

## step:add-tank

The board has a **C** Program and a yellow **tank empty** LED on D13. Select the board to read it.

Add the **JSN-SR04T waterproof ultrasonic sensor** at the top of the tank. Wire **5V** to **5V**, **GND** to **GND**, **Trig** to **D9** and **Echo** to **D10**. Press **Run**, select it and set its **Obstacle distance** to **200 cm**: the water is low, and the LED lights.

## step:add-speed

Add the **slotted speed sensor** around the pump’s encoder wheel. Wire **VCC** to **5V**, **GND** to **GND** and **OUT** to **D2**. Press **Run**, select it and set its **Wheel speed** to **300 rpm**: the Serial monitor shows **Pump: 300 rpm**.

## step:add-meter

Add the **INA226 power monitor**, and a red LED with a 220 Ω resistor that stands in for the pump. Wire the INA226’s **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. The pump’s current must flow through it: wire **IN+** to **5V**, and **IN−** and **VBS** (the bus voltage) to the pump. Press **Run**: the Serial monitor shows the pump’s current.

## hint:needs-tank-sensor

Drag a **JSN-SR04T waterproof ultrasonic sensor** from the **Parts** drawer.

## hint:tank-not-wired

The JSN-SR04T needs **5V** to **5V**, **GND** to **GND**, **Trig** to **D9** and **Echo** to **D10**.

## hint:tank-not-empty

The tank empty LED is off. Keep it running and set the JSN-SR04T’s **Obstacle distance** to 200 cm.

## hint:needs-speed-sensor

Drag a **slotted speed sensor** from the **Parts** drawer.

## hint:speed-not-wired

The speed sensor needs **VCC** to **5V**, **GND** to **GND** and **OUT** to **D2**.

## hint:no-rpm

The Serial monitor doesn’t show the pump at 300 rpm yet. Keep it running and set the speed sensor’s **Wheel speed** to 300.

## hint:needs-meter

Drag an **INA226 power monitor** from the **Parts** drawer.

## hint:meter-not-wired

The INA226 needs **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## hint:meter-not-in-supply

The pump’s current must flow through the INA226: **IN+** to **5V**, and **IN−** and **VBS** to the pump.

## hint:no-current

Press **Run** and open the **Serial monitor**.

## deeper:waterproof

The JSN-SR04T has one sealed transducer on a cable, which both sends and listens. That makes it waterproof, but it is still ringing when close echoes come back, so it can’t measure anything nearer than about 25 cm.

## deeper:encoder-wheel

The speed sensor shines infrared light across a slot. Each time one of the wheel’s 20 slots passes, the light gets through and OUT changes. Twenty pulses make one turn.

## deeper:shunt

The INA226 measures the tiny voltage across a 0.1 Ω resistor, its shunt, in the pump’s supply: 2.5 µV a count. Ohm’s law turns that into current.
