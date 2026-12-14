<!-- Template. Words only: the Circuit is in sim800l-door-text.json. -->

## title

Text me when the door opens

## summary

A Pico-style board watches a reed switch on a door and texts the pretend phone through a SIM800L GSM modem when the door opens. The modem draws bursts of 2 A when it transmits, so it runs straight from a lithium cell, not from the board.

## run

Press **Run**, open the **Serial monitor** and the **Phone**, and wait for the network. Select the reed switch, bring the magnet close (the door shuts), then take it away: the phone gets the text. Turn the cell down to 3.3 V and Run again to see a brown-out.
