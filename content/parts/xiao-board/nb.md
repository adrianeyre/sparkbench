<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **XIAO-lignende kort** er et 3,3 V-kort på størrelse med en tommel, bygget rundt SAMD21, en ARM-brikke. Det har 11 pinner, D0 til D10, langs to kanter, med halve hull så det også kan loddes flatt oppå et annet kort.

Pinne A0 (D0) er en **DAC**: analogWrite på den gir en ekte spenning fra 0 til 3,3 V. Alle de andre pinnene kan lese analoge spenninger, og de fleste kan gjøre PWM.

Det kjører C eller MicroPython, som kaller pinnene A0_D0 til A10_D10. Den gule brukerlampen (LED) lyser når pinnen er LOW. Pinnene tåler bare 3,3 V.
