<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **urkrystall** er en bitteliten kvartskrystall i et tynt metallrør. Den ringer 32 768 ganger i sekundet. Det tallet er 2 ganget med seg selv 15 ganger, så en teller som halverer det 15 ganger, tikker nøyaktig én gang i sekundet.

Derfor brukes den i klokker og armbåndsur. Den er for treg til å gi klokke til hovedkrystalloscillatoren i en mikrokontroller, som trenger 0,4 MHz eller mer.

Med en NOT-port, en tilbakekoblingsmotstand og to små kondensatorer lager den en **Pierce-oscillator**: utgangen på porten blir en firkantbølge med frekvensen til krystallen.
