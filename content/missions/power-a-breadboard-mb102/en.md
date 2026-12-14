<!-- Mission 398. Words only: the circuit and checks are in power-a-breadboard-mb102.json. -->

## title

Power a breadboard from USB

## summary

An MB102 module stands on the rails and powers them from USB. A jumper on each side picks 5 V or 3.3 V.

## complete

Your breadboard runs from the MB102. Each side has its own jumper, so one side can run 5 V parts and the other 3.3 V parts. The switch turns everything off at once.

## step:run-it

The MB102 module is on the left end of the rails, and an LED is ready. Press **Run**: the LED lights from 5 V.

## step:three-volts

Select the module and set both **Top rails** and **Bottom rails** to 3.3 V. Keep the Circuit running: the LED gets dimmer.

## tip:run-it

Press **Run**.

## tip:three-volts

Select the MB102 module and set **Top rails** and **Bottom rails** to 3.3 V.

## hint:needs-mb102

Drag a breadboard power module (MB102) from the **Parts** drawer onto the rails.

## hint:led-dark

The LED does not light. Check the module’s **On** box is ticked.

## hint:still-five-volts

Set both of the module’s rail jumpers to 3.3 V.

## deeper:inside

Inside the MB102 are two small regulators, like an AMS1117: one makes 5 V from the barrel jack, the other 3.3 V from the 5 V. From USB, the 5 V comes straight from the USB socket.
