## title

Ett kryss på ett LED-rutnät

## summary

Ett 8×8-rutnät har 64 adresserbara lysdioder. Rita en röd och en blå diagonal som bildar ett kryss.

## complete

Krysset är ritat. De 64 lysdioderna sitter i en lång kedja som slingrar sig fram och tillbaka, så varannan rad går baklänges. En liten funktion i programmet gör om ett x och ett y till lysdiodens plats i kedjan.

## step:add-grid

Ett USB-nätaggregat ger 5 V till den röda skenan. Kortet har ett **C**-program som ritar två diagonaler. Markera kortet för att läsa det.

Lägg till **RGB-lysdiodmatris 8×8**, med ett **330 Ω motstånd** från **D6** till dess **DIN**. Lägg till en **1000 µF kondensator** över skenorna. Koppla rutnätets **VCC** till **+** och **GND** till **−**.

## step:run-it

Tryck på **Kör**. En röd och en blå diagonal korsar varandra i mitten. Sexton lysdioder lyser.

## tip:run-it

Tryck på **Kör** och titta på rutnätet.

## hint:needs-grid

Dra en **RGB-lysdiodmatris 8×8** från lådan **Delar**.

## hint:grid-not-powered

Rutnätet behöver **VCC** på den röda **+**-skenan och **GND** på den blå **−**-skenan.

## hint:needs-capacitor

Lägg till en **1000 µF kondensator** över skenorna: **+** till **+**, **−** till **−**.

## hint:grid-dark

Rutnätet är mörkt. Kontrollera att **330 Ω motståndet** går från **D6** till **DIN**, inte till **DOUT**. Tryck sedan på **Kör**.

## deeper:snake

Att koppla kedjan som en orm sparar långa kablar: slutet på en rad ligger precis bredvid början på nästa. Priset betalar programmet. På udda rader går lysdiodens nummer från höger till vänster, så funktionen räknar baklänges från radens slut.
