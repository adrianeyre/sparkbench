<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **LED-matrix** har 64 røde LED'er i et kvadrat på 8 gange 8. En MAX7219-chip på printet lyser dem op, én række ad gangen, hurtigere, end øjet kan se.

Den taler over SPI på DIN, CLK og CS. Dens DOUT-ben sender data videre til det næste modul, så du kan kæde fire eller flere sammen på række. Kædede moduler kan rulle en besked fra det ene til det næste.

Den bruges til rullende skilte, ikoner og enkle spil.
