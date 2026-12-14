## title

Et kryss på et LED-rutenett

## summary

Et 8×8-rutenett har 64 adresserbare LED-er. Tegn en rød og en blå diagonal som lager et kryss.

## complete

Krysset er tegnet. De 64 LED-ene sitter i én lang kjede som slynger seg fram og tilbake, så annenhver rad går baklengs. En liten funksjon i programmet gjør en x og en y om til LED-ens plass i kjeden.

## step:add-grid

En USB-forsyning gir 5 V til den røde skinnen. Kortet har et **C**-program som tegner to diagonaler. Velg kortet for å lese det.

Legg til **RGB-LED-matrise 8×8**, med en **330 Ω motstand** fra **D6** til **DIN**. Legg til en **1000 µF kondensator** over skinnene. Koble rutenettets **VCC** til **+** og **GND** til **−**.

## step:run-it

Trykk på **Kjør**. En rød og en blå diagonal krysser hverandre i midten. Seksten LED-er lyser.

## tip:run-it

Trykk på **Kjør** og se på rutenettet.

## hint:needs-grid

Dra en **RGB-LED-matrise 8×8** fra skuffen **Deler**.

## hint:grid-not-powered

Rutenettet trenger **VCC** på den røde **+**-skinnen og **GND** på den blå **−**-skinnen.

## hint:needs-capacitor

Legg til en **1000 µF kondensator** over skinnene: **+** til **+**, **−** til **−**.

## hint:grid-dark

Rutenettet er mørkt. Sjekk at **330 Ω motstanden** går fra **D6** til **DIN**, ikke til **DOUT**. Trykk så på **Kjør**.

## deeper:snake

Å koble kjeden som en slange sparer lange ledninger: slutten av én rad ligger rett ved starten på den neste. Prisen betaler programmet. På oddetallsrader går LED-nummeret fra høyre mot venstre, så funksjonen teller baklengs fra slutten av raden.
