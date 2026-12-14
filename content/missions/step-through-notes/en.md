<!-- Mission 251. Words only: the circuit and checks are in step-through-notes.json. -->

## title

Step through notes

## summary

A step sequencer plays the next of eight notes on each tick of a clock. A slow 555 makes the ticks.

## complete

The sequencer plays a new note on every tick. Each rising edge on CLK moves it on one step, and after eight it starts again. The 555 sets the speed: a slower clock plays a slower tune. Change **Pattern** to hear a bassline.

## step:add-sequencer

A 555 clock is ready and ticks about four times a second. Add a **step sequencer**. Its VCC leg goes to the red wire and its GND leg to the black wire. Its CLK leg goes to the 555’s output, pin 3.

## step:run-it

Press **Run**. Each tick plays the next note. Then select the sequencer and set **Pattern** to bassline.

## tip:run-it

Press **Run**, then select the sequencer and set **Pattern** to bassline.

## hint:needs-sequencer

Drag a **step sequencer** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:sequencer-power

The sequencer’s VCC leg must share a column with the red wire.

## hint:sequencer-ground

The sequencer’s GND leg must share a column with the black wire.

## hint:clock-not-on-output

The CLK leg must share a column with the 555’s output, pin 3.

## hint:needs-bassline

Select the sequencer and set **Pattern** to bassline.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:no-sound

The clock never goes high. Check the sequencer’s CLK leg is on pin 3.

## hint:stuck-on

The clock never goes low. Keep the Circuit running a little longer.

## deeper:tempo-from-the-clock

The 555 clock runs at about

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

So the sequencer plays about four notes a second. Use a smaller capacitor for a faster tune.
