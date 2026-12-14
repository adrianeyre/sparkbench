<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX485-modulen** gjør serieporten på et kort om til **RS-485**: ett tvunnet ledningspar, A og B, som kan frakte byte flere hundre meter ut til mange kort. Den er halv dupleks, så bare én modul kan snakke om gangen. Sett **DE** (sender på) HIGH for å snakke, og trekk **RE** LOW for å lytte; de fleste kobler DE og RE til én pinne på kortet, HIGH mens den sender og LOW resten av tiden. Vent til alle byte er sendt (`Serial.flush()`) før du senker DE, ellers blir slutten av meldingen borte.

**DI** tar TX fra kortet, og **RO** gir det den hører til RX på kortet. Koble **A** på hver modul til A og **B** til B: Bytter du dem, kommer ingenting gjennom. En lang buss trenger en **120 Ω-terminering** mellom A og B i hver ende. Modulen har én montert; slå av **120 Ω-terminering montert** på alle moduler midt på en buss.

Den går på **5 V**; DI-en leser fint TX fra et 3,3 V-kort. Den passer til lange serielle koblinger mellom kort, Modbus-sensorer og maskiner i fabrikker og drivhus.
