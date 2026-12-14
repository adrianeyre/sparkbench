## title

Slå store laster av og på

## summary

Et lite signal styrer et relé, og releet slår en egen last av og på.

## overview

En pinne eller en knapp kan bare gi litt strøm. En lampe, en motor eller en varmeovn trenger mye mer. Derfor bruker vi en **bryter som en annen krets styrer**.

Det er to hovedmåter.

- En **transistor** har ingen bevegelige deler. Den er rask og liten. Men den slipper bare strømmen gjennom én vei, og den har et lite spenningsfall.
- Et **relé** er en spole som trekker en metallkontakt. Det har en ekte bryter inni. Det holder lasten adskilt fra signalet. Det er tregere, og det klikker.

Her slår en transistor spolen i releet av og på. Kontaktene i releet slår så lysene av og på. Det viser at begge ideene jobber sammen.

## components

- **DC-forsyning**: 5 V.
- **Trykknapp**: det lille signalet.
- **Basismotstand**: 4,7 kΩ.
- **NPN-transistor**: slår relèspolen av og på.
- **Relé**: spolen trekker en kontakt over. COM er den midterste kontakten. NC er sluttet i hvile. NO sluttes når spolen er på.
- **Frihjulsdiode**: over spolen, for å fange støtet.
- **To LED-er**: rød på NC og grønn på NO. Hver har en motstand på 330 Ω.

## circuit

Trykk på **Kjør**. Releet er i hvile, så det røde lyset er på.

Hold knappen inne. Transistoren slår seg på, spolen får strøm og kontakten skifter. Rødt slukker og grønt lyser.

Slipp. Releet faller tilbake og rødt kommer tilbake. Kanskje du ser dioden fange støtet.

## maths

Knappen trenger bare å bære basisstrømmen:

$$ I_B = (V − 0.7) / R_B $$

Det er omtrent {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. Spolen tar mye mer, omtrent 70 mA. Transistoren dekker forskjellen.

Kontaktene i releet tåler opptil 10 A. Så ett lite trykk slår av og på en last som er mange ganger større enn knappen kunne klart. Lastkretsen har også sin egen vei, adskilt fra spolen.

## deeper:thyristor

En **tyristor** er en bryter som låser seg. En liten puls slår den på, og den blir på til strømmen stopper. Den brukes til store laster, for eksempel lysdimmere for strømnettet. Denne simulatoren har ingen tyristor ennå, så her gjør et relé eller en transistor jobben.
