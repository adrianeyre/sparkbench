## title

Pekytor på ett tangentbord

## summary

En MPR121 känner av ett finger nära någon av tolv ytor utan rörliga delar. Ett kort listar de ytor du rör vid.

## complete

Ditt pektangentbord fungerar. MPR121-chippet känner av den lilla förändringen i varje yta när ett finger kommer nära. Kortet frågar det över I2C vilka ytor som berörs, skriver ut varje ytas nummer och tänder lysdioden medan någon yta berörs.

## step:add-led

**Pektangentbordet (MPR121)** ligger redan på Arbetsbänken, kopplat till kortet: VCC till **3V3**, SDA till **A4** och SCL till **A5**. Lägg till en röd **lysdiod** och ett motstånd på 220 Ω för att visa en beröring. Motståndet går från kortets **D13**-stift till lysdiodens långa ben. Det korta benet går vid den svarta kabeln.

## step:touch-a-pad

Tryck på **Kör**. Markera tangentbordet och tryck på **Pekyta 5**. Kortet skriver ut att ytan berördes, och lysdioden tänds.

## tip:touch-a-pad

Tryck på **Kör**, markera sedan tangentbordet och tryck på **Pekyta 5**.

## hint:needs-led

Dra en **lysdiod** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:keypad-sda-not-on-a4

Tangentbordets SDA-kabel måste nå kortets **A4**-stift. Den är redan kopplad: flytta den inte.

## hint:led-not-on-d13

Motståndet och lysdioden måste bilda en kedja från kortets **D13**-stift till den svarta kabeln. Lysdiodens långa ben vetter mot motståndet.

## hint:no-touch

Kortet har inte sett någon beröring. Tryck på **Kör** och tryck sedan på **Pekyta 5**.

## hint:led-lit

Lysdiodens ström är inte rätt än.

## hint:no-touch-seen

Lysdioden är mörk. Tryck på **Kör**, markera tangentbordet och tryck på **Pekyta 5**.

## deeper:capacitive-touch

Ett finger nära en yta lägger till en liten smula kapacitans. MPR121 laddar och laddar ur varje yta många gånger per sekund och märker förändringen. Inget behöver tryckas ned, och ytan kan sitta bakom ett tunt lager plast.
