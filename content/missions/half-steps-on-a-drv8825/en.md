<!-- Mission 271. Words only: the circuit and checks are in half-steps-on-a-drv8825.json. -->

## title

Half steps on a DRV8825

## summary

A DRV8825 can take smaller steps when you tie its M0 Pin high. Join it to 5 V and count the turns.

## complete

M0 high puts the DRV8825 in half-step mode: 400 steps make one turn. The motor is smoother, and the Program counted the turns on the Serial Monitor. The DRV8825 makes its own logic supply from the motor’s 12 V, so it needs no VDD wire.

## step:add-driver

Add a **DRV8825 driver**. Its STEP and DIR Pins go to the board’s pins 3 and 4. Its VMOT Pin goes by the red wire and its GND Pin by the black wire. Its four coil Pins go to the NEMA 17.

## step:join-m0

Add a Wire from the driver’s **M0** Pin to the board’s **5V** Pin. Press **Run**: the Serial Monitor counts the turns, and the motor takes half steps.

## hint:needs-driver

Drag a **DRV8825 driver** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:step-not-on-pin

The driver’s STEP must share a column with the board’s pin 3.

## hint:dir-not-on-pin

The driver’s DIR must share a column with the board’s pin 4.

## hint:vmot-not-to-plus

The driver’s VMOT must share a column with the red wire.

## hint:gnd-not-to-minus

The driver’s GND must share a column with the black wire.

## hint:m0-not-high

The driver’s M0 must be joined by a Wire to the board’s 5V Pin.

## hint:motor-current

The motor isn’t getting the right current yet.

## hint:motor-still

No current reaches the motor. Check the four coil Pins meet the NEMA 17.

## hint:no-turns

The turn count hasn’t reached 1 yet. Run a little longer.

## deeper:m-pins

The three Pins M0, M1 and M2 pick the step size. All low is full steps. M0 high is half steps. More Pins high give quarter, eighth, sixteenth and thirty-second steps. Each halving gives twice as many steps for one turn.
