<!-- Mission 243. Words only: the circuit and checks are in pick-a-passive-buzzer.json. -->

## title

Pick a passive buzzer

## summary

A passive buzzer has no tune of its own. A 555 timer gives it a signal, and it plays at that pitch.

## complete

Your buzzer plays a note. The 555 flips its output on and off hundreds of times a second. A passive buzzer follows that signal, so the note is the one the timer sets. A magnetic buzzer and a mini piezo buzzer work the same way, with a different feel and a different current.

## step:add-capacitor

The 555 timer and its two resistors are ready. Add a **ceramic capacitor** from the timer’s pins 2 and 6 to the − rail. Its 100 nF is just right.

## step:add-buzzer

Add a **passive buzzer** from the timer’s output (pin 3) to the − rail. A **magnetic buzzer** or a **mini piezo buzzer** will do too. Press **Run**.

## hint:needs-capacitor

Drag a **ceramic capacitor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:capacitor-not-on-timer

One leg of the capacitor must share a column with the Wire from pins 2 and 6. The other leg goes to the − rail.

## hint:needs-buzzer

Drag a **passive buzzer** from the **Parts** drawer.

## hint:buzzer-not-on-output

The buzzer’s + leg must share a column with the timer’s pin 3.

## hint:buzzer-not-to-minus

The buzzer’s − leg must go to the − rail.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:no-sound

The buzzer never gets a high voltage. Check the capacitor, and that the buzzer is on pin 3.

## hint:stuck-on

The buzzer’s voltage never drops. The timer is not flipping. Check the capacitor.

## deeper:passive-or-active

A passive buzzer is only a coil or a crystal that moves when the voltage changes. The pitch comes from the signal, so one buzzer can play many notes. An active buzzer has its own oscillator and always plays one note. A passive one costs less to make, and it needs a signal source such as a 555 or a board’s tone().
