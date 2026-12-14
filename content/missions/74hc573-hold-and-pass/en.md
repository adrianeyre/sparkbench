<!-- Mission 357. Words only: the circuit and checks are in 74hc573-hold-and-pass.json. -->

## title

Hold a number and pass it on

## summary

A 74HC573 latch grabs two switches when you press its button. A 74HC245 then passes the number on to the LEDs.

## complete

The latch remembers the number after you let go, and the bus chip passes it to the LEDs. Chips in a computer share wires this way, each one taking its turn.

## step:add-bus

The switches, the **74HC573** latch and its button are ready. Add the **74HC245** between the latch and the LEDs, notch to the left. Press **Run** and hold the button: the first LED copies switch 1.

## step:let-go

Let go of the button. Then select the DIP switch and untick **Switch 1**. Press **Run**: the LED stays on. The latch still holds the old number.

## tip:let-go

Let go of the button, then untick Switch 1 on the DIP switch.

## hint:needs-bus

Drag a 74HC245 bus transceiver from the **Parts** drawer.

## hint:needs-latch

The 74HC573 latch must stay in the circuit.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:bus-not-on-latch

A0 (Pin 2) of the 74HC245 must join Q0 (Pin 19) of the latch. Put the chip where its Ghost hint shows.

## hint:led-off

Hold the button so the latch copies the switches. Check DIR (Pin 1) is on + and OĒ (Pin 19) on −.

## hint:switch-still-on

Untick **Switch 1** on the DIP switch.

## hint:not-held

Press the button once while switch 1 is on, let go, then turn the switch off. The LED should stay lit.

## deeper:bus

While **LE** is high, the latch copies its inputs. When LE goes low, it holds them.

The 74HC245 passes signals from A to B while DIR is high, and from B to A while it is low. With OĒ high it lets go of both sides, so another chip can use the same wires. Many chips can share one set of wires, called a **bus**.
