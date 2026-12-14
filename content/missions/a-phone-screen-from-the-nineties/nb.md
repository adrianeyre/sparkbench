## title

En telefonskjerm fra nittitallet

## summary

Nokia 5110-skjermen er liten, grå og veldig billig. Den går på 3,3 V, så gi den strøm fra 3,3 V-pinnen på kortet og vis en tittel.

## complete

Den gamle telefonskjermen fungerer. Den har 84 prikker bortover og 48 nedover, og går bare på 3,3 V. Bakgrunnslys-pinnen er en LED, så den deler de samme 3,3 V.

## step:add-power

Kortet har et **C**-program som skriver en tittel. Velg kortet for å lese det.

Legg til **Nokia 5110**-skjermen. Koble **GND** til **GND**. Koble **VCC** og **LIGHT** til **3V3**-pinnen på kortet, ikke **5V**. Så de fem signalledningene. **SCK** går til **D13** og **MOSI** til **D11**. **CS** går til **D4**, **DC** til **D5** og **RES** til **D3**.

## step:run-it

Trykk på **Kjør**. Tittelen dukker opp, med en strek under.

## tip:run-it

Trykk på **Kjør** og se på skjermen.

## hint:needs-screen

Dra en **Nokia 5110**-skjerm fra skuffen **Deler**.

## hint:screen-not-powered

Skjermen trenger **GND** på **GND**, og både **VCC** og **LIGHT** på **3V3**.

## hint:screen-not-wired

Sjekk de fem signalledningene: **SCK** til **D13**, **MOSI** til **D11**, **CS** til **D4**, **DC** til **D5** og **RES** til **D3**.

## hint:screen-blank

Skjermen viser ingen tittel ennå. Den trenger **3V3**, ikke **5V**, så sjekk strømledningene. Trykk så på **Kjør**.

## deeper:voltage

5110-brikken er laget for 3,3 V. På 5 V kan den bli ødelagt. Dette kortet gir også 5 V på signalpinnene, noe ekte bygger løser med motstander som skjærer signalet ned. Simulatoren er snillere enn virkeligheten.
