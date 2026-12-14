<!-- Mission 45. Words only: the circuit and checks are in end-stop-alert.json. -->

## title

End stop alert

## summary

A microswitch tells a machine it has hit the end. Make it light an LED and sound a buzzer.

## complete

Your end stop works. When a moving part presses the lever, the microswitch closes. The LED and the buzzer sit side by side after it, so both get the full voltage.

## step:add-microswitch

Add a **microswitch** from the red wire to the LED’s resistor. Press **Run**. Select it and use **Press and hold**, as a moving part would. The LED lights.

## step:add-buzzer

Add an **active buzzer** beside the LED. Its + leg goes after the microswitch, and its − leg to the − rail. Press **Run** and press the lever again.

## hint:needs-microswitch

Drag a microswitch from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:microswitch-not-in-loop

The microswitch, resistor and LED must make one loop: + rail, microswitch, resistor, LED, − rail.

## hint:led-current

The LED current is not right yet.

## hint:led-off

The LED is off. Select the microswitch and hold **Press and hold**.

## hint:buzzer-not-after-switch

The buzzer’s + leg must share a column with the microswitch’s free leg.

## hint:buzzer-not-to-minus

The buzzer’s − leg must reach the − rail.

## hint:buzzer-current

The buzzer is not sounding yet.

## hint:buzzer-quiet

The buzzer is quiet. Is the lever pressed? Check the buzzer’s + leg is on the microswitch side.

## deeper:nc-no

Real microswitches often have three legs: common, **normally open** (NO) and **normally closed** (NC). A 3D printer uses NC end stops: if a wire breaks, the printer sees "end reached" and stops safely.
