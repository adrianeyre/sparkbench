<!-- Mission 278. Words only: the circuit and checks are in sweep-a-hobby-servo.json. -->

## title

Sweep a hobby servo

## summary

A hobby servo turns to an angle. A small MG90S or a big MG996R do the same job from one signal wire.

## complete

The servo swings to 0° and then to 180°. The board sends a pulse every 20 ms, and the pulse width sets the angle. A small servo such as the MG90S and a strong one like the MG996R use the same three wires. The big one just pulls more current.

## step:add-servo

Add a **hobby servo**. A **micro servo MG90S** is a good start; a **servo MG996R** or a plain **servo** will do too. Its signal leg goes to the board’s pin 9. Its power leg goes by the red wire and its ground leg by the black wire.

## step:run-it

Press **Run**. The servo swings from end to end, once a second. Select it to see the current it takes.

## tip:run-it

Press **Run**. The servo swings to 0°, waits, then swings to 180°.

## hint:needs-servo

Drag a **hobby servo**, such as the micro servo MG90S, from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:signal-not-on-pin

The servo’s signal leg must share a column with the board’s pin 9.

## hint:power-not-to-plus

The servo’s power leg must share a column with the red wire.

## hint:ground-not-to-minus

The servo’s ground leg must share a column with the black wire.

## hint:servo-current

The servo isn’t drawing the right current yet.

## hint:servo-still

The servo isn’t getting power. Check its three legs.

## hint:program-silent

Press **Run** and wait a moment for the Program to reach the far end.

## deeper:pulse-width

A hobby servo listens for a pulse every 20 ms. A pulse of 0.6 ms means 0°, 1.5 ms means the middle and 2.4 ms means 180°. Inside, a small motor turns until a sensor says it has reached that angle.

## deeper:big-and-small

The MG90S is a small servo with plastic or metal gears. The MG996R is bigger and stronger. A big servo can take over an amp when it pushes hard, so give it its own supply and not the board’s 5 V Pin.
