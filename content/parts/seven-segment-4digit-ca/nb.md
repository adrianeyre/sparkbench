<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **4-sifret 7-segmentskjerm** har fire sifre i én blokk, på bare 12 pinner. På denne versjonen med felles anode har hvert siffer sin egen felles pinne (D1 til D4), koblet til anodene på de åtte LED-ene sine. Segmentpinnene (a til g og dp) deles av alle fire sifrene.

Det er forskjellen fra versjonen med felles katode: her velger du et siffer ved å sette pinnen **høy**, og et segment lyser når pinnen settes **lav**. Et Program skrevet for den ene viser ikke riktig på den andre før nivåene byttes om.

For å vise fire forskjellige sifre bruker du **multipleksing**: velg ett siffer, sett segmentene, vent noen millisekunder, og gå så videre. Gjøres det fort nok, blander øyet dem til et stødig tall. Sett en motstand på hver segmentpinne.

Den brukes til klokker, tidtakere og tellere.
