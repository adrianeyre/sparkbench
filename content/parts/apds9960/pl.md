<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**APDS-9960** to trzy czujniki w jednej małej obudowie. Mówi, jak blisko jest coś (liczba bliskości od 0, daleko, do 255, bardzo blisko), odczytuje światło czerwone, zielone, niebieskie i jasność ogólną oraz widzi ruch dłoni w górę, w dół, w lewo lub w prawo. Rozmawia z płytką przez I2C pod adresem 0x39.

Siedzi na małej fioletowej płytce, a ciemna podłużna obudowa ma dwa okienka: jedno dla diody podczerwonej, drugie dla czujników. Pin INT przechodzi w stan niski, gdy coś się dzieje, na przykład gest albo zbliżenie dłoni. Działa tylko na 3,3 V: 5 V na VCC go uszkodzi.

Nadaje się do przełączników bezdotykowych, lamp włączanych machnięciem i telefonów, które wyłączają ekran przy uchu.
