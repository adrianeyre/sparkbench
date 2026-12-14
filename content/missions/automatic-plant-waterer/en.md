<!-- Mission 409. Words only: the circuit and checks are in automatic-plant-waterer.json. -->

## title

Automatic plant waterer

## summary

A soil probe tells a board when a plant is dry, and the board switches on a 12 V pump through a TIP120 until the soil is wet again.

## complete

Your plant waters itself. The probe and the 10 kΩ resistor make a divider: dry soil reads high, so the board switches the pump on. The diode across the pump catches its kick each time it stops, so the transistor lives a long life.

## step:add-probe

Add the **soil moisture probe** from pin A0 to the − rail. Press **Run**: the soil is dry, so the board prints that it is watering.

## step:add-pump

A pin can’t power a pump. Add a **TIP120** with its base to the 1 kΩ resistor and its emitter to the − rail. Add the **peristaltic pump** from the + rail to the TIP120’s collector. Press **Run**: the pump runs.

## step:add-flyback

The pump’s motor is a coil. When it stops, it kicks back a big spike. Add a **1N4007 diode** across the pump, its stripe to the + rail. Press **Run**, then select the probe and raise **Moisture** to 80 %: the pump stops.

## hint:needs-probe

Drag a soil moisture probe from the **Parts** drawer.

## hint:probe-not-on-a0

One leg of the probe must join pin A0, the other the − rail.

## hint:not-dry

The board doesn’t think the soil is dry. Check the probe goes from A0 to the − rail.

## hint:needs-transistor

Drag a TIP120 Darlington transistor from the **Parts** drawer.

## hint:needs-pump

Drag a peristaltic pump from the **Parts** drawer.

## hint:pump-to-plus

The pump’s + wire must reach the + rail, the 12 V supply.

## hint:pump-to-collector

The pump’s − wire must join the TIP120’s collector (C).

## hint:pump-current

The pump isn’t doing what it should yet.

## hint:pump-off

The pump doesn’t run. Check the TIP120: base (B) to the 1 kΩ resistor, emitter (E) to the − rail.

## hint:diode-not-on-pump

The diode’s plain end must join the pump’s − wire, at the collector.

## hint:diode-not-to-plus

The diode’s striped end must reach the + rail.

## hint:pump-still-on

The pump still runs. Water the plant: select the probe and raise **Moisture** while the Circuit runs.

## deeper:flyback-diode

A coil fights any change in its current. Switch it off and its voltage leaps far above the supply to keep the current going. The diode gives that current a path round the coil, so the spike never reaches the transistor.

## deeper:valve-or-pump

A pump pushes water up from a tank. A solenoid valve instead lets water through from a tap that already has pressure. Both are coils, and both need the diode.
