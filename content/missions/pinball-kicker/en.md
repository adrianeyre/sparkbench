<!-- Mission 276. Words only: the circuit and checks are in pinball-kicker.json. -->

## title

Pinball kicker

## summary

A button and a transistor fire a 5 V solenoid, like the kicker in a pinball machine. A diode keeps the transistor safe.

## complete

The solenoid is a coil with a metal plunger. Current through the coil pulls the plunger in with a click. When you let go, the coil kicks a spike of voltage. The diode gives that spike a way round the coil, so the transistor is not harmed.

## step:add-solenoid

Add a **solenoid**. A **5 V** one suits this battery. One leg goes by the red wire. The other goes by the transistor’s collector (C). Press **Run**, select the button and use **Press and hold**: the solenoid pulls in.

## step:add-flyback

Add a **diode** across the solenoid, its stripe to the red wire. It catches the spike when the solenoid lets go.

## hint:needs-solenoid

Drag a **solenoid** from the **Parts** drawer.

## hint:solenoid-not-to-plus

One solenoid leg must share a column with the red wire.

## hint:solenoid-not-on-collector

The other solenoid leg must share a column with the transistor’s collector (C).

## hint:solenoid-current

The solenoid isn’t getting the right current yet.

## hint:solenoid-off

The solenoid is still. Select the button and use **Press and hold**.

## hint:diode-not-on-coil

The diode’s plain end must join the solenoid leg by the transistor.

## hint:diode-not-to-plus

The diode’s striped end must reach the red wire.

## deeper:plunger-force

The pull of a solenoid grows with the current and the number of turns of wire. A 5 V solenoid like this takes about 200 mA. A 12 V one has more turns of thinner wire, so it pulls harder from a higher supply.
