## title

Velg et relé

## summary

Et relé er en bryter som styres av en magnet. Spolen trenger riktig spenning: 3, 5, 12 eller 24 V.

## complete

Spolen klikket relét over, og kontaktene tente LED-en. Et 3 V-, 5 V-, 12 V- eller 24 V-relé virker alle, men hvert av dem trenger en forsyning som passer til spolen. Spolen og kontaktene er ikke koblet sammen, så en liten krets kan slå en annen av og på.

## step:add-relay

En grønn LED med en 1 kΩ-motstand sitter på kortet. Legg til et **relé**. **C1**-pinnen går ved den røde ledningen og **C2**-pinnen ved den svarte ledningen. **COM**-pinnen går ved den røde ledningen, og **NO**-pinnen til motstanden. Bruk **12 V-relé**et, eller et annet: **3 V**, **5 V** eller **24 V**.

## step:match-coil

Velg **DC-forsyning** og still **Spenning** slik at den passer til spolen i relét: 12 V for 12 V-relét. Trykk på **Kjør**. Relét klikker over, og LED-en lyser.

## tip:match-coil

Velg **DC-forsyning** og still **Spenning** slik at den passer til spolen i relét. Trykk på **Kjør**.

## hint:needs-relay

Dra et relé fra skuffen **Deler** over på kortet.

## hint:short-circuit

Pluss- og minussiden er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:coil1-not-to-plus

C1-pinnen på relét må dele kolonne med den røde ledningen.

## hint:coil2-not-to-minus

C2-pinnen på relét må dele kolonne med den svarte ledningen.

## hint:com-not-to-plus

COM-pinnen på relét må dele kolonne med den røde ledningen.

## hint:no-not-to-lamp

NO-pinnen på relét må dele kolonne med det frie beinet på motstanden.

## hint:coil-current

Spolestrømmen er ikke riktig ennå.

## hint:coil-weak

Nesten ingen strøm går gjennom spolen. Sitter spolen over den røde og den svarte ledningen?

## hint:lamp-current

LED-strømmen er ikke riktig ennå.

## hint:lamp-dark

LED-en er mørk, så relét har ikke klikket over. Still spenningen på **DC-forsyning** slik at den passer til spolen i relét.

## deeper:coil-voltages

Spolen i et relé virker som en motstand. En 5 V-relespole er omtrent 70 Ω, så den tar omtrent 70 mA ved 5 V. En 12 V-spole er omtrent 400 Ω og tar 30 mA. En 24 V-spole er omtrent 1600 Ω og tar 15 mA. Et relé trenger omtrent tre fjerdedeler av spolespenningen for å trekke, og slipper ved omtrent en tidel.
