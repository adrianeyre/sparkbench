<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC165** er et skifteregister, der læser otte indgange gennem tre pins på kortet. Trækkes SH/LD̄ lav, kopieres niveauerne på A til H ind i chippen i samme øjeblik. Når SH/LD̄ er høj igen, flytter hver stigende kant på CLK hver bit ét sted mod QH, så kortet læser dem efter hinanden på én enkelt pin.

Den er en chip med 16 ben, der forsynes med 2 til 6 V. CLK INH skal være lav, for at clocken virker; Q̄H giver den samme bit inverteret. SER fylder registret fra den anden ende: Forbind den til QH på en anden 74HC165, og kortet læser seksten indgange på én gang.

Hver indgang skal have et bestemt niveau, så knapper får en pull-up- eller pull-down-modstand. Den passer til knappaneler, DIP-kontaktindstillinger og tastaturer. I C læser `shiftIn` en byte; i MicroPython clocker du den med `machine.Pin`.
