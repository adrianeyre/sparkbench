<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX485-modulet** gør et boards serielle port til **RS-485**: ét snoet ledningspar, A og B, som kan bære bytes flere hundrede meter ud til mange boards. Det er halv dupleks, så kun ét modul må tale ad gangen. Sæt **DE** (sender til) HIGH for at tale, og træk **RE** LOW for at lytte; de fleste forbinder DE og RE til ét ben på boardet, HIGH mens der sendes og LOW resten af tiden. Vent på, at alle bytes er sendt (`Serial.flush()`), før du sænker DE, ellers går slutningen af beskeden tabt.

**DI** tager boardets TX, og **RO** giver det, den hører, til boardets RX. Forbind hvert moduls **A** til A og **B** til B: byttes de om, kommer intet igennem. En lang bus skal have en **120 Ω-terminering** mellem A og B i hver ende. Modulet har en monteret; slå **120 Ω-terminering monteret** fra på ethvert modul midt på en bus.

Det kører på **5 V**; dets DI læser fint TX fra et 3,3 V-board. Det passer til lange serielle forbindelser mellem boards, Modbus-sensorer og maskiner på fabrikker og i drivhuse.
