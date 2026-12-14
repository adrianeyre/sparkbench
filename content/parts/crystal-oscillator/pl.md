<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł generatora kwarcowego** to kwarc i obwód, który wprawia go w drgania, zamknięte w jednej metalowej puszce z czterema pinami w rogach obrysu układu z 14 wyprowadzeniami.

Daj mu 5 V na VCC i 0 V na GND, a jego pin OUT poda falę prostokątną o jego częstotliwości. Nie są potrzebne żadne kondensatory ani rezystory.

Podłącz OUT do XTAL1 mikrokontrolera, żeby go taktować, albo do układu logicznego, który potrzebuje zegara. Jego Ustawienie **Częstotliwość** wybiera od 1 MHz do 20 MHz.
