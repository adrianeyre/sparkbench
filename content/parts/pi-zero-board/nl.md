<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **Pi Zero-achtig board** is een piepkleine single-boardcomputer: een hele computer, met wifi, op een board zo groot als een kauwgomstrip. Het heeft dezelfde header met 40 pinnen als het Pi-achtige board, met GPIO-pinnen van 3,3 V die genummerd zijn met hun BCM-nummers.

Het draait één Python-programma na een korte opstart, die iets trager is dan op het grotere Pi-achtige board. Stuur leds, knoppen en motoren aan met `gpiozero`, en bereik het netwerk met `requests`. Het heeft geen analoge ingangen, en zijn pinnen mogen nooit 5 V krijgen.

Het staat op de werkbank naast het breadboard. In Sparkbench is het netwerk nep, binnen je browser.
