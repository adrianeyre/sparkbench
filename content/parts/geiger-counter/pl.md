<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Licznik Geigera** liczy promieniowanie jonizujące. Jego długa szklana rura Geigera–Müllera jest wypełniona gazem pod napięciem 400 V: każda cząstka, która przez nią przeleci, robi maleńką lawinę prądu, a płytka zamienia ją w kliknięcie brzęczyka, mrugnięcie diody LED i impuls na wyjściu.

Jego trzypinowe złącze ma GND, 5V i VIN. Mimo nazwy VIN to wyjście: jest podciągnięty i przy każdym zliczeniu przechodzi w stan niski na około 100 µs. Podłącz go do pinu płytki i licz zbocza opadające przerwaniem. Zliczenia przychodzą losowo: około 151,5 na minutę na każde µSv/h, więc promieniowanie tła (około 0,1 µSv/h) daje mniej więcej 15 na minutę.

Ustaw **Poziom promieniowania** w µSv/h podczas Uruchomienia.
