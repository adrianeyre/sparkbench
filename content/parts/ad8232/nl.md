<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **AD8232-hartmonitor** is een klein rood printje dat het elektrische signaal van het hart meet, een ECG (elektrocardiogram). Drie plakkers op de huid, aangesloten op de 3,5 mm-aansluiting, vangen een paar duizendsten van een volt op. De AD8232-chip versterkt en filtert ze tot een lijn op zijn OUTPUT-pin.

De lijn laat de vorm van elke slag zien: een kleine P-golf, de hoge, scherpe R-piek en een ronde T-golf. Lees OUTPUT een paar honderd keer per seconde met analogRead, of bekijk hem in de Serial Plotter. LO+ en LO− worden hoog als een plakker loslaat, zodat een programma een losse plakker kan onderscheiden van een vlakke lijn. Trek SDN laag en hij gaat slapen. Hij werkt op 3,3 V.

Hij is alleen om van te leren, niet voor medisch gebruik.
