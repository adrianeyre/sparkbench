<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL345** to trójosiowy akcelerometr. Czuje, w którą stronę ciągnie grawitacja, więc płytka może rozpoznać, jak bardzo jest przechylona. Sam potrafi też wykryć mocne stuknięcie lub podwójne stuknięcie i zgłosić przerwanie na pinie.

Siedzi na małej płytce z ośmiopinowym złączem: GND, VCC, CS, INT1, INT2, SDO, SDA i SCL. Gdy CS jest w stanie wysokim (moduł podciąga go do zasilania), mówi przez I2C: SDO w stanie niskim lub otwarty daje adres 0x53, SDO w stanie wysokim 0x1D. Ściągnij CS do stanu niskiego, a przejdzie na SPI: SDA to wejście danych, SDO wyjście danych, a SCL zegar.

Jego zakres to ±2 g, ±4 g, ±8 g lub ±16 g, a w trybie pełnej rozdzielczości jeden krok to około 4 mg. Nadaje się do alarmów przechylenia, sterowania stuknięciem, poziomnic i wykrywaczy upadku.
