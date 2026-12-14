## title

Ett stapeldiagram som följer en ratt

## summary

En slinga med 8 adresserbara LED bildar ett stapeldiagram. Ju längre du vrider på ratten, desto fler LED tänds.

## complete

Stapeln följer ratten. Slingan är en lång kedja av LED på en enda datatråd. Längre slingor fungerar likadant, men de behöver mycket mer ström från matningen.

## step:add-strip

En USB-matning ger 5 V till den röda skenan, och en ratt är redan kopplad till **A0**. Kortet har ett **C**-program som tänder en stapel. Markera kortet för att läsa det.

Lägg till **RGB-lysdiodslingan**, med ett **330 Ω-motstånd** från **D6** till dess **DIN**. Lägg till en **1000 µF-kondensator** över skenorna. Koppla slingans **VCC** till **+** och **GND** till **−**.

## step:turn-it

Tryck på **Kör**. Med ratten i mitten tänds ungefär hälften av LED i en grön stapel. Vrid ratten upp och ner: stapeln växer och krymper.

## tip:turn-it

Tryck på **Kör** och vrid sedan på ratten.

## hint:needs-strip

Dra en **RGB-lysdiodslinga** från lådan **Delar**.

## hint:strip-not-powered

Slingan behöver **VCC** på den röda **+**-skenan och **GND** på den blå **−**-skenan.

## hint:needs-capacitor

Lägg till en **1000 µF-kondensator** över skenorna: **+** till **+**, **−** till **−**.

## hint:strip-dark

För få LED lyser. Kontrollera att rattens mittben går till **A0**. Kontrollera att **330 Ω-motståndet** går från **D6** till **DIN**, inte till **DOUT**.

## deeper:current

Varje LED kan ta ungefär 60 mA på full vit. Åtta LED kan ta nästan en halv ampere, och en slinga med 60 LED kan ta 3,6 A. Programmet ställer in en låg ljusstyrka, och långa slingor behöver en egen strömförsörjning, inte kortet.
