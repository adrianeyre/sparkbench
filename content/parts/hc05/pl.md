<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-05** to moduł szeregowy Bluetooth. Tekst, który płytka wyśle na pin RXD, wychodzi z pinu TXD sparowanego z nim modułu, i odwrotnie, z prędkością 9600 baud. Dla płytki to po prostu port szeregowy.

Dwa HC-05 parują się, gdy mają tę samą nazwę pary, a jeden jest master, a drugi slave. Włącz **Udawany telefon** w Ustawieniach slave'a, a sparuje się z udawanym telefonem. Tekst tego telefonu możesz czytać i wpisywać w monitorze sieci. Pin STATE jest HIGH, gdy jest sparowany.

Trzymaj EN w stanie HIGH podczas włączania, a wystartuje w trybie poleceń AT z prędkością 38400 baud. Wtedy odpowiada na polecenia takie jak `AT`, `AT+NAME?` i `AT+ROLE=1`, które zmieniają jego nazwę i rolę. Płytka przyjmuje 3,6 V do 6 V na VCC, ale RXD jest wejściem 3,3 V. Z płytki 5 V podaj RXD przez dzielnik (1 kΩ i 2 kΩ).
