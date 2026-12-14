<!-- Template. Words only: the Circuit is in pico-keypad-scanner.json. -->

## title

Scan a keypad in Python

## summary

A Pico-style board scans a 3×4 keypad itself: it pulls one column LOW at a time and looks for a row that goes LOW with it.

## run

Press **Run** and open the **Serial monitor**. Press a key: the board prints it and lights its own LED. Hold three keys at three corners of a square and the fourth corner's key shows up too: that is ghosting.
