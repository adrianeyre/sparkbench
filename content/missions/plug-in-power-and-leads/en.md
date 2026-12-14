<!-- Mission 405. Words only: the circuit and checks are in plug-in-power-and-leads.json. -->

## title

Plug-in power and test leads

## summary

Power one LED from a wall adapter and one from USB. Add sockets for a meter and clip a lead to finish a circuit.

## complete

Both LEDs shine from plug-in power. The barrel jack takes a 9 V adapter, and the USB-C breakout takes 5 V from a charger. The crocodile clip lead closed the green LED’s loop.

## step:jack

The red LED on the near half has no power. Place a **DC barrel jack** where the Ghost hint shows. Its centre pin (the tip) is + from a 9 V adapter. Press **Run**.

## step:usb

Now place a **USB-C breakout** on the far half. Its VBUS Pin brings 5 V from a USB charger. Its GND Pin shares the ground Wire with the jack.

## step:meter

Add a pair of **4 mm banana sockets** across the red LED’s supply, with the Wire the Ghost hint shows. A meter’s leads plug in here.

## step:clip

The green LED’s resistor has no power yet. Clip the **crocodile clip lead** from the Bench between Hole f3, the USB VBUS, and Hole f10, by the resistor. Press **Run**.

## hint:needs-jack

Drag a DC barrel jack from the **Connectors** group of the **Parts** drawer.

## hint:red-dark

The red LED isn’t lit. Press **Run**. The jack’s tip must join the resistor’s strip.

## hint:needs-usb

Drag a USB-C breakout from the **Connectors** group.

## hint:usb-not-joined

Its GND Pin must share a strip with the ground Wire, in column 4.

## hint:needs-banana

Drag the banana sockets from the **Connectors** group.

## hint:banana-not-on-supply

The red socket must join the jack’s tip, and the black socket the jack’s sleeve.

## hint:needs-clip

Drag a crocodile clip lead from the **Connectors** group onto the Bench.

## hint:clip-not-on-usb

Clip one end of the lead to Hole f3, by the USB VBUS Pin, and the other to Hole f10.

## hint:green-dark

The green LED isn’t lit. Press **Run**, and check both clips are on.

## deeper:centre-positive

Most adapters are **centre-positive**: the pin inside the plug is +. Some are centre-negative, shown by a symbol on the label. Plug in the wrong one and the circuit gets its power the wrong way round.

## deeper:usb-c

A USB-C charger only turns its 5 V on when it sees a 5.1 kΩ resistor from each CC Pin to ground. The breakout has them built in.
