<!-- Template. Words only: the Circuit is in ir-board-to-board.json. -->

## title

Board-to-board IR

## summary

One board sends the remote’s keys 1, 2 and 3 with IrSender through an infrared LED; another hears them on an IR receiver, prints them and toggles an LED.

## run

Press **Run** and open the **Serial monitor** for the receiving board. Once a second it prints the next command, 12, 24 or 94, and its LED changes. No Wire joins the two boards’ signals: the IR message crosses the Bench. Turn the infrared LED round and nothing gets through.
