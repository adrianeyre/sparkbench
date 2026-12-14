<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu Digispark** to maleńka płytka zbudowana wokół ATtiny85, układu z ośmioma pinami. Nie ma gniazda USB: koniec płytki ma kształt wtyczki USB, więc wkłada się ją prosto do komputera.

Ma sześć pinów, od P0 do P5, i nie ma portu szeregowego. Zamiast tego biblioteka DigiKeyboard robi z niej **klawiaturę USB**: Program może pisać tekst i naciskać klawisze na komputerze. DigiKeyboard.delay czeka, utrzymując przy tym USB przy życiu.

P3 i P4 przenoszą sygnały USB; P3 ma rezystor podciągający 1,5 kΩ, więc czyta HIGH, gdy nic nie jest podłączone. Jej dioda LED jest na P1. Zasilaj ją z USB albo napięciem 7–16 V na VIN.
