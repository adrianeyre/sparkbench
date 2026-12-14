<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **4-sifret 7-segmentskjerm** har fire sifre i én blokk, på bare 12 pinner. På denne versjonen med felles katode har hvert siffer sin egen felles pinne (D1 til D4), koblet til katodene på de åtte LED-ene sine. Segmentpinnene (a til g og dp) deles av alle fire sifrene.

Derfor kan du ikke tenne alle fire sifrene samtidig med forskjellige tall. I stedet bruker du **multipleksing**: trekk pinnen til ett siffer lav, sett segmentene for tallet, vent noen millisekunder, og gå så videre til neste siffer. Gjøres det fort nok, blander øyet blinkene, og alle fire sifrene ser ut til å lyse. Dette kalles synets treghet.

Sett en motstand på hver segmentpinne, ikke på sifferpinnene, så hvert segment får den samme trygge strømmen. Hvert siffer lyser bare en fjerdedel av tiden, så det ser litt svakere ut enn et enkelt siffer.

Den brukes til klokker, tidtakere og tellere.
