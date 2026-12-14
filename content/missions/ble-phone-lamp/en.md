<!-- Mission 196. Words only: the circuit and checks are in ble-phone-lamp.json. -->

## title

Bluetooth Low Energy lamp

## summary

Phones talk to most new gadgets with Bluetooth Low Energy. Switch a lamp from the phone through an HM-10 BLE module, and see when it is connected.

## complete

The lamp answers over Bluetooth Low Energy. The Program is the same as for an HC-05: only the radio differs, and an HM-10 can’t connect to an HC-05 or HC-06. Its STATE pin is HIGH while the phone is connected.

## step:add-hm10

Place the **HM-10** module. Wire its **TXD** to the board’s **D0** (RX), its **RXD** to the middle of the two resistors, **VCC** to **5V**, **GND** to − and **STATE** to the green LED’s resistor. Press **Run**: the board says “Send 1 for on, 0 for off”. Open the **Phone** and send **1**.

## step:rename

Find it on the phone by name: select the HM-10 and set its **Pair name** to **ROBOT**.

## tip:rename

Select the HM-10 on the breadboard and change **Pair name** in its Settings.

## hint:needs-hm10

Drag an **HM-10** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:txd-not-on-d0

The module’s **TXD** must reach the board’s **D0**: what it sends, the board receives.

## hint:vcc-not-on-5v

The module’s **VCC** needs the board’s **5V** pin.

## hint:gnd-not-on-minus

The module’s **GND** must reach the blue − rail.

## hint:no-greeting

Press **Run**: the board prints “Send 1 for on, 0 for off”.

## hint:not-renamed

Select the **HM-10** and pick **ROBOT** for its **Pair name**.

## deeper:low-energy

Bluetooth Low Energy sleeps between short bursts of radio, so a coin cell can last for months. Phones talk to it through apps rather than as a serial port, which is why it needs its own kind of module.

## deeper:brk-pin

Pulling the HM-10’s **BRK** pin LOW drops the link, so a board can hang up on the phone.
