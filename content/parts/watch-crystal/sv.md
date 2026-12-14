<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **klockkristall** är en pytteliten kvartskristall i ett tunt metallrör. Den svänger 32 768 gånger i sekunden. Det talet är 2 multiplicerat med sig självt 15 gånger, så en räknare som halverar det 15 gånger tickar exakt en gång i sekunden.

Det är därför klockor och armbandsur använder den. Den är för långsam för att klocka en mikrokontrollers huvudkristalloscillator, som behöver 0,4 MHz eller mer.

Med en NOT-grind, ett återkopplingsmotstånd och två små kondensatorer gör den en **Pierce-oscillator**: grindens utgång blir en fyrkantsvåg med kristallens frekvens.
