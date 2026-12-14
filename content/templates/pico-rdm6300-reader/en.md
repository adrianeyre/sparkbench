<!-- Template. Words only: the Circuit is in pico-rdm6300-reader.json. -->

## title

Pico RDM6300 tag reader in Python

## summary

A Pico-style board reads an RDM6300 on UART0. The module needs 5 V from VBUS, and its TX is 5 V too, so a 1 kΩ and 2 kΩ divider brings it down to about 3.3 V for GP1.

## run

Press **Run**, open the **Serial monitor**, then select the reader and set **Tag held to the reader** to a card.
