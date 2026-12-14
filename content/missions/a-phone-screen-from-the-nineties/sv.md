## title

En telefonskärm från nittiotalet

## summary

Nokia 5110-skärmen är liten, grå och väldigt billig. Den går på 3,3 V, så mata den från kortets 3,3 V-ben och visa en rubrik.

## complete

Den gamla telefonskärmen fungerar. Den har 84 punkter på bredden och 48 på höjden, och går bara på 3,3 V. Dess bakgrundsbelysningsben är en LED, så den delar samma 3,3 V.

## step:add-power

Kortet har ett **C**-program som skriver en rubrik. Markera kortet för att läsa det.

Lägg till **Nokia 5110**-skärmen. Koppla **GND** till **GND**. Koppla **VCC** och **LIGHT** till kortets **3V3**-ben, inte **5V**. Sedan de fem signalkablarna. **SCK** går till **D13** och **MOSI** till **D11**. **CS** går till **D4**, **DC** till **D5** och **RES** till **D3**.

## step:run-it

Tryck på **Kör**. Rubriken dyker upp, med en linje under.

## tip:run-it

Tryck på **Kör** och titta på skärmen.

## hint:needs-screen

Dra en **Nokia 5110**-skärm från lådan **Delar**.

## hint:screen-not-powered

Skärmen behöver **GND** på **GND**, och både **VCC** och **LIGHT** på **3V3**.

## hint:screen-not-wired

Kontrollera de fem signalkablarna: **SCK** till **D13**, **MOSI** till **D11**, **CS** till **D4**, **DC** till **D5** och **RES** till **D3**.

## hint:screen-blank

Skärmen visar ingen rubrik ännu. Den behöver **3V3**, inte **5V**, så kontrollera dess strömkablar. Tryck sedan på **Kör**.

## deeper:voltage

5110-kretsen är gjord för 3,3 V. Vid 5 V kan den skadas. Det här kortet ger 5 V även på sina signalben, vilket riktiga byggare löser med motstånd som sänker signalen. Simulatorn är snällare än verkligheten.
