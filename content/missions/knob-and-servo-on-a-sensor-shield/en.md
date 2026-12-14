<!-- Mission 176. Words only: the circuit and checks are in knob-and-servo-on-a-sensor-shield.json. -->

## title

Knob and servo on a sensor shield

## summary

A sensor shield gives every pin of the Uno-style board its own G, V and S header. Plug a knob into A0’s and a servo into pin 9’s, and make the servo follow the knob.

## complete

The servo follows the knob. Each of the shield’s columns brings one Pin out with its own 5 V and ground beside it, so a three-wire part plugs straight in with no extra Wires to the rails.

## step:add-knob

A **sensor shield** is stacked on the **Uno-style board**. Its **A0** column’s **S** and **V** pins are already wired to the breadboard. Select the board to read its Program.

Add a **potentiometer** as the knob: its middle pin (the wiper) in the strip wired to **A0 S**, one end in the strip from **A0 V** (5 V), and the other end on the **−** rail.

## step:add-servo

Add a **servo**. Its **signal** goes in the strip wired to pin **9**’s **S**, **V+** in the strip from pin 9’s **V**, and **GND** on the **−** rail.

## step:run-it

Press **Run**. The knob is halfway, so **A0** reads about 512 and the servo turns to about 90°. The **Serial monitor** shows both numbers.

## step:turn-knob

While it Runs, turn the knob all the way up. **A0** reads 1023 and the servo swings round to **180°**.

## tip:run-it

Press **Run** and open the **Serial monitor**.

## tip:turn-knob

Turn the knob all the way while it Runs.

## hint:needs-knob

Drag a **potentiometer** from the **Parts** drawer onto the breadboard.

## hint:knob-not-on-a0

The potentiometer’s middle pin (its wiper) goes in the strip wired to the shield’s **A0 S** pin.

## hint:knob-ends

One end of the potentiometer goes in the strip wired to **A0 V** (5 V), the other on the **−** rail.

## hint:needs-servo

Drag a **servo** from the **Parts** drawer.

## hint:servo-not-on-d9

The servo’s **signal** goes to the strip wired to pin **9 S**, and **V+** to the strip wired to pin **9 V** (5 V).

## hint:servo-no-ground

Wire the servo’s **GND** to the **−** rail.

## hint:no-angle

Press **Run** and open the **Serial monitor** under the board: the Program prints the knob and the angle five times a second.

## hint:not-at-180

Turn the knob all the way up while the Program Runs, so its wiper is at the end wired to 5 V.

## deeper:gvs

On a sensor shield, **G** is ground, **V** is 5 V and **S** is the signal Pin. Servos and most sensor modules have three wires in the same order, so they plug in with one connector each, and every part gets its own power pins.

## deeper:map

`map(knob, 0, 1023, 0, 180)` scales one range onto another: 0 becomes 0°, 1023 becomes 180°, and 512 lands about halfway, at 90°. The servo library turns the angle into a pulse 1 to 2 milliseconds long, 50 times a second.
