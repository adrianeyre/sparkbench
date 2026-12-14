## title

Et kryds på et LED-gitter

## summary

Et 8×8-gitter har 64 adresserbare LED'er. Tegn en rød og en blå diagonal, der danner et kryds.

## complete

Krydset er tegnet. De 64 LED'er sidder i én lang kæde, der slanger sig frem og tilbage, så hver anden række løber baglæns. En lille funktion i programmet laver et x og et y om til LED'ens plads i kæden.

## step:add-grid

En USB-forsyning giver 5 V til den røde skinne. Printet har et **C**-program, der tegner to diagonaler. Markér printet for at læse det.

Tilføj **RGB-LED-matrix 8×8** med en **330 Ω modstand** fra **D6** til dens **DIN**. Tilføj en **1000 µF kondensator** over skinnerne. Forbind gitterets **VCC** til **+** og **GND** til **−**.

## step:run-it

Tryk på **Kør**. En rød og en blå diagonal krydser hinanden i midten. Seksten LED'er lyser.

## tip:run-it

Tryk på **Kør** og se på gitteret.

## hint:needs-grid

Træk en **RGB-LED-matrix 8×8** fra skuffen **Dele**.

## hint:grid-not-powered

Gitteret skal have **VCC** på den røde **+**-skinne og **GND** på den blå **−**-skinne.

## hint:needs-capacitor

Tilføj en **1000 µF kondensator** over skinnerne: **+** til **+**, **−** til **−**.

## hint:grid-dark

Gitteret er mørkt. Tjek, at **330 Ω modstanden** går fra **D6** til **DIN** og ikke til **DOUT**. Tryk så på **Kør**.

## deeper:snake

Når du kobler kæden som en slange, sparer du lange ledninger: enden af én række sidder lige ved siden af starten på den næste. Prisen betaler programmet. På ulige rækker går LED-nummeret fra højre mod venstre, så funktionen tæller baglæns fra rækkens ende.
