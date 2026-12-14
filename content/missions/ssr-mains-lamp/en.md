<!-- Mission 368. Words only: the circuit and checks are in ssr-mains-lamp.json. -->

## title

Quiet mains switch

## summary

Never work on real mains: this is a simulation. A bedroom lamp’s relay clicks too loudly at night. Switch the mains lamp with a solid-state relay instead: no moving parts, no click.

## complete

The lamp switches silently. The board’s 5 V lights an LED inside the solid-state relay, and a TRIAC on the mains side turns on at the next zero crossing. Switching at zero volts makes no sudden surge.

## step:add-indicator

The board’s **D7** drives the solid-state relay on the Bench, and its output is in the lamp’s live wire. Add a red LED to show the input, from the 1 kΩ resistor on D7 to −. Press **Run**: the LED and the lamp come on together.

## step:switch-off

Keep the Run going. After two seconds D7 goes LOW: the lamp goes out, silently, at the next zero crossing.

## tip:switch-off

Leave the Run going for two more seconds and watch the lamp.

## hint:needs-ssr

The **Solid-state relay** should be on the Bench. Drag one from the **Parts** drawer.

## hint:needs-indicator

Drag an **LED** from the **Parts** drawer onto the breadboard.

## hint:input-not-on-d7

The relay’s **3 +** terminal must reach **D7**, which the Program sets HIGH.

## hint:input-minus

The relay’s **4 −** terminal must reach the blue − rail.

## hint:lamp-off

The lamp should be on. Check terminal **1** goes to the mains **L** and **2** to the lamp’s **L**.

## hint:indicator-off

The LED should light with the lamp. Its long leg goes to the 1 kΩ resistor and its short leg to −.

## hint:lamp-still-on

Let the Run go on: the Program turns D7 LOW after two seconds.

## deeper:zero-crossing

Switching on at the peak of the mains, 325 V, makes a sudden surge of current and a crackle of radio noise. A zero-crossing relay waits for the voltage to pass through zero, at most 10 ms.

## deeper:stays-on

Like a TRIAC, it stays on until the current next falls to zero. So turning the input off lets the lamp finish its half-cycle before it goes out.
