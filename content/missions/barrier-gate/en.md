<!-- Mission 361. Words only: the circuit and checks are in barrier-gate.json. -->

## title

Barrier gate

## summary

A car park needs a gate that lifts when a car arrives. Shine a laser across the entrance onto a receiver, and lift a servo’s arm when the beam is broken.

## complete

The gate works. The KY-008 laser shines across the entrance onto the receiver, so its OUT stays HIGH. A car breaks the beam, OUT goes LOW, and the Program turns the servo to 90° to lift the arm.

## step:add-laser

Add the **laser module (KY-008)**: **S** to **D7** and **−** to −. Then add the **laser receiver module**: **OUT** to **D2**, **VCC** to the board’s **5V** pin and **GND** to −. Press **Run**: the beam shines on the receiver and its OUT is HIGH.

## step:add-gate

Add the **servo** as the gate’s arm: **SIG** to **D9**, **V+** to **5V** and **GND** to −. Then let a car through: select the receiver and turn **Beam blocked** on. The arm lifts.

## hint:needs-laser

Drag a **Laser module (KY-008)** from the **Parts** drawer onto the breadboard.

## hint:needs-receiver

Drag a **Laser receiver module** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:laser-not-on-d7

The laser’s **S** pin must reach **D7**: the Program turns it on there.

## hint:laser-gnd

The laser’s **−** pin must reach the blue − rail.

## hint:receiver-not-on-d2

The receiver’s **OUT** must reach **D2**, which the Program reads.

## hint:receiver-vcc

The receiver’s **VCC** needs the board’s **5V** pin.

## hint:beam-not-seen

D2 is not HIGH: the receiver doesn’t see the beam. Check the laser is on D7 and the receiver’s **Aimed at a laser** Setting is ticked.

## hint:needs-servo

Drag a **Servo** from the **Parts** drawer onto the breadboard.

## hint:servo-not-on-d9

The servo’s **SIG** must reach **D9**: the Program drives it there.

## hint:gate-not-up

The Serial monitor hasn’t said **Gate up**. Select the receiver during the Run and turn **Beam blocked** on.

## deeper:why-a-laser

A laser’s beam stays narrow across a whole car park, so all its light lands on the small receiver. An ordinary LED’s light spreads out and would be too faint by the time it got there.

## deeper:fail-safe

If the laser fails, the receiver sees no beam and the gate lifts. That is the safe way round: a broken sensor never traps a car.
