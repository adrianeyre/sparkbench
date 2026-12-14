<!-- Mission 27. Words only: the circuit and checks are in one-way-street.json. -->

## title

One-way street

## summary

A diode lets current through one way only. Fit one each way round and see.

## complete

The green LED lights through the diode that faces forward. The red one stays dark, because its diode faces the wrong way and blocks the current.

## step:forward-diode

Add a **diode** from the red wire to the green LED’s resistor. The stripe end (the cathode) faces the resistor. Press **Run**. The green LED lights.

## step:backward-diode

Add a second **diode** for the red LED, but turn it round. Its stripe goes to the red wire. Press **Run**. The red LED stays dark.

## hint:needs-diode

Drag a diode from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:diode-not-forward

The diode must point from + towards the green LED: its plain end by the red wire, its stripe by the resistor.

## hint:green-current

The green LED’s current isn’t right yet.

## hint:green-dark

The green LED is dark. Is the diode the right way round?

## hint:needs-second-diode

You need a second diode, for the red LED.

## hint:diode-not-backward

The second diode must face backwards: its stripe (the cathode) in the red wire’s column.

## hint:red-current

The red LED should stay dark.

## hint:red-lit

Current gets through to the red LED. Turn its diode the other way round.

## deeper:forward-and-reverse

A silicon diode conducts once its anode is about 0.7 V above its cathode: it is **forward biased**. Turned round, it is **reverse biased** and only a tiny leakage current flows, far too little to light an LED. An LED is a diode too, which is why it only lights one way round.
