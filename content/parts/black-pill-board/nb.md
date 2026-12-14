<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **Black Pill-lignende kort** er et raskt 3,3 V-kort bygget rundt STM32F411, en ARM Cortex-M4-brikke som går på 100 MHz. Det ligner på det Blue Pill-lignende kortet, men har en USB-C-kontakt, mer minne og en brukerknapp merket KEY.

Pinnene har navn etter port, som PA0 og PB7. Pinner merket FT tåler 5 V; de andre gjør ikke det. Den blå LED-en på PC13 lyser når pinnen er LOW, og KEY-knappen er koblet til PA0.

Det kjører C eller MicroPython, der pinnene heter for eksempel "C13" eller "A0".
