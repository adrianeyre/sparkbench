<!-- Mission 319. Words only: the circuit and checks are in two-probes-one-wire.json. -->

## title

Two probes on one wire

## summary

A DS18B20 probe sits in a fish tank. Add a second probe for the room on the same data wire, and the board reads both.

## complete

Both probes share one data wire. Each DS18B20 has its own 64-bit address burned in at the factory, so the board can ask each one in turn. You could add ten more probes to the same wire, and still use only one board pin.

## step:add-probe

The board already reads one **DS18B20 probe** on **D2**, with a 4.7 kΩ pull-up. Add a second **DS18B20 probe** beside it. Its **GND** goes to −, its **VDD** to the board’s **5V** Pin and its **DQ** to the same **D2** wire.

## step:warm-the-room

Press **Run** and open the **Serial monitor**. The board says it found 2 probes and prints both temperatures. Select the new probe and raise its **Temperature** to 30 °C. The LED lights.

## tip:warm-the-room

Press **Run**, then select the second probe and raise its **Temperature**.

## hint:needs-probe

Drag a second **DS18B20 probe** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:dq-not-shared

Each probe’s **DQ** must share a column with the board’s **D2** Pin. Both use the same wire.

## hint:vdd-not-on-5v

Each probe’s **VDD** must share a column with the board’s **5V** Pin.

## hint:gnd-not-to-minus

Each probe’s **GND** must share a column with the black wire.

## hint:one-probe

The board has not found 2 probes. Check that the new probe’s **DQ** is on **D2**, then press **Run** again.

## hint:led-lit

The LED current is not right yet.

## hint:room-still-cool

The LED is dark. Select the new probe and raise its **Temperature** above 26 °C while the Circuit runs.

## deeper:one-wire-bus

On the 1-Wire bus the board pulls the line low in short or long pulses to send bits. The probes answer the same way. The 4.7 kΩ resistor pulls the line back up between pulses. At the start, the board searches the bus bit by bit to find every probe’s address.

## deeper:parasite-power

A DS18B20 can even run with no VDD wire at all, by charging a tiny capacitor from the data line. This is called parasite power. It saves a wire on a long cable, but the pull-up must be strong enough while the probe measures.
