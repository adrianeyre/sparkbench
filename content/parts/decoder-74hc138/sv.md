<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC138** är en 3-till-8-avkodare. Den har tre adressingångar, A0 till A2, och åtta utgångar, Ȳ0 till Ȳ7.

Adressen är ett tal från 0 till 7. Utgången med det numret går låg, och alla andra förblir höga. Så tre Ben kan välja en av åtta saker.

Den fungerar bara när Ē1 och Ē2 är låga och E3 är hög. Annars är alla utgångar höga.

En LED från + via ett motstånd till en utgång lyser när den utgången är vald. Den går på 2 V till 6 V.
