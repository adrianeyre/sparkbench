<!-- Mission 216. Words only: the circuit and checks are in pick-a-jk-flip-flop.json. -->

## title

Pick a JK flip-flop

## summary

With J and K held high, a JK flip-flop flips on every clock edge.

## complete

Each tap flipped the LED: on, then off, then on again. With J and K both high the JK flip-flop toggles. The 74HCT112 and the 74LS112 each hold two of these.

## step:add-chip

A **push button** is ready to act as the clock. Add a **JK flip-flop** chip across the middle gap, by it. Any one will do: a 74HCT112 or a 74LS112.

## step:add-led

Add a 330 Ω **resistor** and a red **LED** from the Q output to the − side. Press **Run**. Tap the button once with **Press and hold**. The LED lights. Tap again and it goes out.

## hint:needs-chip

Drag the JK flip-flop chip from the **Parts** drawer to the middle gap.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:did-not-toggle

The LED is off. Tap the clock button once and let go. This chip flips when the clock falls, as you let go.

## deeper:toggle

A JK flip-flop has two control inputs. J=1, K=0 sets Q high. J=0, K=1 sets it low. J=1, K=1 **toggles** it. This chip reacts when the clock falls from high to low.
