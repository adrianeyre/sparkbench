<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **CD4017** is een decadeteller. Hij heeft tien uitgangen, Q0 tot Q9, en er is er altijd maar één hoog.

Elke keer dat CLK van laag naar hoog gaat, schuift de hoge uitgang één plek op. Na Q9 gaat hij terug naar Q0. Zet een led op elke uitgang en het licht loopt langs de rij. Dat is een looplicht.

Houd CLK INH hoog om hem te stoppen. Een hoog op RST stuurt hem terug naar Q0. Verbind Q5 met RST en hij telt maar tot 4. CO is hoog bij de tellingen 0 tot 4, zodat hij een tweede chip een klok kan geven.

Het is een CMOS-chip. Hij werkt op 3 V tot 15 V en is traag, ongeveer 300 ns. Verbind ingangen die je niet gebruikt met + of −.
