<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **urkrystal** er en bitte lille kvartskrystal i et tyndt metalrør. Den ringer 32.768 gange i sekundet. Det tal er 2 ganget med sig selv 15 gange, så en tæller, der halverer det 15 gange, tikker præcis én gang i sekundet.

Derfor bruger ure den. Den er for langsom til at give klokke til en mikrocontrollers hovedkrystaloscillator, der skal have 0,4 MHz eller mere.

Med en NOT-port, en tilbagekoblingsmodstand og to små kondensatorer laver den en **Pierce-oscillator**: Portens udgang bliver en firkantbølge med krystallens frekvens.
