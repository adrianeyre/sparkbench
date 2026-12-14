<!-- Mission 341. Words only: the circuit and checks are in bluetooth-remote.json. -->

## title

Bluetooth remote

## summary

A remote control should light a lamp on a robot across the room. Pair two Bluetooth modules so the robot hears the remote’s button.

## complete

The robot hears the remote. Two **HC-05** modules with the same name pair up when one is the master and the other the slave. Then each byte one board prints arrives on the other board’s Serial, as if a long wire joined them.

## step:add-module

The remote board has its **HC-05**, set as the master and named ROBOT. Add a second **HC-05** for the robot. Wire its **VCC** to the robot board’s **5V**, **GND** to − and **TXD** to the robot’s **D0**, its RX pin.

## step:pair

The two modules only pair when they share a name. Select the new module and set its **Pair name** to ROBOT. Press **Run** and hold the remote’s button: the robot’s lamp lights.

## step:let-go

Let go of the button. The remote sends 0 now, and the lamp goes out. Open the **Network monitor** to see each message go across.

## tip:pair

Select the robot’s HC-05, set **Pair name** to ROBOT, then Run and hold the button.

## tip:let-go

Release the button while the Circuit runs.

## hint:needs-module

Drag an **HC-05** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:module-not-powered

The robot’s HC-05 needs power: **VCC** to the robot board’s **5V** pin, **GND** to −.

## hint:module-not-on-rx

The module’s **TXD** sends what it hears, so it goes to the robot board’s **D0** (RX).

## hint:lamp-off

The lamp is dark. Set the robot module’s **Pair name** to ROBOT, then Run and hold the button. The **Network monitor** shows a lost message.

## hint:lamp-still-on

Let go of the button while it runs. The lamp goes out on the next 0.

## deeper:master-and-slave

A slave waits to be found, and a master goes looking for a slave with its pair name. A phone is always the master, so a module you use with a phone stays a slave.

## deeper:the-divider

The HC-05 works at 3.3 V inside. The remote board’s TX gives 5 V, so two resistors bring it down to about 3.3 V before it reaches RXD. The module’s TXD gives 3.3 V, which a 5 V board reads as HIGH.
