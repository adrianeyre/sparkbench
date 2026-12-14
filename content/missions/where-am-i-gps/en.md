<!-- Mission 340. Words only: the circuit and checks are in where-am-i-gps.json. -->

## title

Where am I?

## summary

An explorer wants a box that says where it is. Add a GPS module that listens to satellites and sends the location to the board.

## complete

Your box knows where it is. The GPS hears timing signals from satellites high above. From how late each one arrives, it works out how far away each satellite is, and so where on Earth it must be.

## step:add-gps

The board has a Program that uses **TinyGPS++**. Select the board to read it.

Add the **NEO-6M GPS module**. Wire **VCC** to the board’s **3V3** pin and **GND** to −. Then cross the serial wires: the GPS’s **TX** to the board’s **RX2**, and its **RX** to **TX2**. Press **Run** and open the **Serial monitor**: “No fix yet”.

## step:fix

Take it outside: select the GPS and switch **Satellite fix** on. The location appears in the Serial monitor and the green LED lights.

## step:travel

Now fly to Sydney: set the GPS’s **Latitude** to **-33.8568** and **Longitude** to **151.2153**. A minus latitude means south of the equator.

## tip:fix

Select the GPS and switch **Satellite fix** on.

## tip:travel

Select the GPS and change **Latitude** and **Longitude**.

## hint:needs-gps

Drag a **NEO-6M GPS module** from the **Parts** drawer.

## hint:short-circuit

Something joins + straight to −. Check each wire on the rails.

## hint:gps-not-powered

The GPS needs **VCC** on the board’s **3V3** pin and **GND** on −.

## hint:gps-not-crossed

Serial wires cross over: the GPS’s **TX** (what it sends) goes to the board’s **RX2** (what it hears), and its **RX** to **TX2**.

## hint:gps-silent

The board hasn’t heard the GPS yet. Check **TX** goes to **RX2**, press **Run** and wait a couple of seconds.

## hint:no-fix

No location yet. Select the GPS and switch **Satellite fix** on, then wait a couple of seconds.

## hint:fix-led-dark

The green LED is off. Check the LED and its resistor go from **D2** to −.

## hint:not-in-sydney

The Serial monitor doesn’t show Sydney yet. Set the GPS’s **Latitude** to -33.8568 while it runs.

## deeper:nmea

The GPS sends plain text lines called NMEA sentences, once a second. Each starts with a dollar sign and a name such as `GPRMC`. TinyGPS++ reads them one character at a time and picks out the numbers.

## deeper:cold-start

A real GPS can take a minute to get its first fix outdoors, and may get none indoors. It has to find at least four satellites: three for where it is, and one more to correct its own clock.
