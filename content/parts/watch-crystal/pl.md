<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Kwarc zegarkowy** to malutki rezonator kwarcowy w cienkiej metalowej rurce. Drga 32 768 razy na sekundę. Ta liczba to 2 pomnożone przez siebie 15 razy, więc licznik, który dzieli ją na pół 15 razy, tyka dokładnie raz na sekundę.

Dlatego używają go zegary i zegarki. Jest za wolny, żeby taktować główny generator kwarcowy mikrokontrolera, który potrzebuje 0,4 MHz lub więcej.

Z bramką NOT, rezystorem sprzężenia zwrotnego i dwoma małymi kondensatorami tworzy **oscylator Pierce'a**: wyjście bramki staje się falą prostokątną o częstotliwości kwarcu.
