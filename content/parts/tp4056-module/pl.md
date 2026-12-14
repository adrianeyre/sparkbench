<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł TP4056** ładuje jedno ogniwo Li-ion z 5 V. Podłącz 5 V do IN+ i IN−, a ogniwo do B+ i B−.

Najpierw ładuje stałym prądem, ustawionym przez rezystor programujący. Gdy ogniwo osiągnie 4,2 V, utrzymuje 4,2 V, a prąd powoli spada. Gdy prąd jest mały, kończy ładowanie. Czerwona lampka oznacza ładowanie, a niebieska pełne naładowanie.

OUT+ i OUT− są połączone z ogniwem, więc projekt może z niego działać. Jeśli ogniwo bardzo się rozładuje, moduł odcina OUT−, żeby je chronić. Podczas Uruchomienia ogniwo się ładuje, więc jego napięcie rośnie.
