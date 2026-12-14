## title

En telefonskærm fra halvfemserne

## summary

Nokia 5110-skærmen er lille, grå og meget billig. Den kører på 3,3 V, så giv den strøm fra boardets 3,3 V-ben og vis en titel.

## complete

Den gamle telefonskærm virker. Den har 84 prikker på tværs og 48 ned og kører kun på 3,3 V. Dens baggrundslys-ben er en LED, så den deler de samme 3,3 V.

## step:add-power

Boardet har et **C**-program, der skriver en titel. Vælg boardet for at læse det.

Tilføj **Nokia 5110**-skærmen. Forbind **GND** til **GND**. Forbind **VCC** og **LIGHT** til boardets **3V3**-ben, ikke **5V**. Så de fem signalledninger. **SCK** går til **D13** og **MOSI** til **D11**. **CS** går til **D4**, **DC** til **D5** og **RES** til **D3**.

## step:run-it

Tryk på **Kør**. Titlen dukker op med en streg under.

## tip:run-it

Tryk på **Kør**, og se på skærmen.

## hint:needs-screen

Træk en **Nokia 5110**-skærm fra skuffen **Dele**.

## hint:screen-not-powered

Skærmen skal have **GND** på **GND**, og både **VCC** og **LIGHT** på **3V3**.

## hint:screen-not-wired

Tjek de fem signalledninger: **SCK** til **D13**, **MOSI** til **D11**, **CS** til **D4**, **DC** til **D5** og **RES** til **D3**.

## hint:screen-blank

Skærmen viser endnu ingen titel. Den skal have **3V3**, ikke **5V**, så tjek dens strømledninger. Tryk så på **Kør**.

## deeper:voltage

5110-chippen er lavet til 3,3 V. Ved 5 V kan den tage skade. Dette board giver også 5 V på sine signalben, og det klarer rigtige bygger med modstande, der skærer signalet ned. Simulatoren er venligere end virkeligheden.
