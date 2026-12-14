<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4017** är en dekadräknare. Den har tio utgångar, Q0 till Q9, och bara en är hög åt gången.

Varje gång CLK går från låg till hög flyttar sig den höga utgången ett steg. Efter Q9 går den tillbaka till Q0. Sätt en LED på varje utgång så springer ljuset längs raden. Det är ett LED-rinnljus.

Håll CLK INH hög för att stoppa den. En hög på RST skickar den tillbaka till Q0. Koppla Q5 till RST så räknar den bara till 4. CO är hög för räknevärdena 0 till 4, så den kan klocka ett andra chip.

Det är ett CMOS-chip. Det går på 3 V till 15 V och är långsamt, ungefär 300 ns. Koppla ingångar som du inte använder till + eller −.
