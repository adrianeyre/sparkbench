<!-- Mission 195. Words only: the circuit and checks are in hc06-phone-lamp.json. -->

## title

HC-06 phone lamp

## summary

The HC-06 is the HC-05’s simpler cousin: four pins and only the slave role. Wire one up so your phone can switch a lamp.

## complete

The phone can switch the lamp through the HC-06. To the Program it is just Serial, exactly as with an HC-05. The HC-06 can only wait to be connected, so it suits a board that a phone controls.

## step:add-hc06

Place the **HC-06** module. Wire its **TXD** to the board’s **D0** (RX), its **RXD** to the middle of the two resistors, **VCC** to **5V** and **GND** to −. Press **Run**: the board says “Send 1 for on, 0 for off”. Open the **Phone** and send **1**.

## step:rename

Give it a name you’ll spot on the phone: select it and set its **Pair name** to **ROBOT**. An HC-05 master with the same name would now connect to it too.

## tip:rename

Select the HC-06 on the breadboard and change **Pair name** in its Settings.

## hint:needs-hc06

Drag an **HC-06** from the **Parts** drawer onto the breadboard.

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

Select the **HC-06** and pick **ROBOT** for its **Pair name**.

## deeper:hc06-or-hc05

The HC-05 has EN and STATE pins and can be master or slave. The HC-06 has neither: it is always a slave, and it takes AT commands whenever nothing is connected, with replies that have no line endings.
