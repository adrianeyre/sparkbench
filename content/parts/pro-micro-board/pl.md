<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu Pro Micro** to mała płytka 5 V zbudowana wokół ATmega32U4. W odróżnieniu od większości płytek jej układ ma wbudowane USB, więc nie potrzebuje układu USB–UART.

Dzięki temu może udawać **klawiaturę albo mysz USB**. Z bibliotekami Keyboard i Mouse Program może pisać tekst i naciskać klawisze na komputerze albo przesuwać wskaźnik i klikać. Patrz, co pisze w udawanym komputerze.

Jej port Serial to samo USB; piny TXO i RXI to drugi port, Serial1. Dwie diody LED pokazują ruch na USB; dioda RX na pinie 17 świeci, gdy pin jest w stanie LOW.
