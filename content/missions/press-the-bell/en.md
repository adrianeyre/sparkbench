<!-- Mission 12. Words only: the circuit and checks are in press-the-bell.json. -->

## title

Press the bell

## summary

Build a doorbell: a buzzer that sounds only while you hold a button.

## complete

Ding! A push button is a switch that is only on while you hold it. Let go and a spring opens the loop again, so the buzzer stops.

## step:add-buzzer

Add an **Active buzzer**. Its − leg goes in the black wire’s column. Its + leg goes in the empty column next to it.

## step:add-button

Now add a **Push button** from the red wire to the buzzer’s + leg. Press **Run**. Select the button and hold **Press and hold**. The buzzer sounds.

## hint:needs-buzzer

Drag an **Active buzzer** from the **Parts** drawer.

## hint:buzzer-minus

The buzzer’s − leg must share a column with the black wire.

## hint:needs-button

Drag a **Push button** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:button-not-in-series

The button and the buzzer must make one loop: + rail, button, buzzer, − rail. Check that one side of the button shares a column with the buzzer’s + leg.

## hint:buzzer-current

The buzzer isn’t getting the right current yet.

## hint:not-pressed

No current flows through the buzzer. Hold the button down with **Press and hold** while the Circuit runs.

## deeper:momentary

A push button is a **momentary** switch: it only stays closed while something holds it. A toggle switch is **latching**: it stays where you leave it. Doorbells, keyboards and game controllers use momentary switches.
