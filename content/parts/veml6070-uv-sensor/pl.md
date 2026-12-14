<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Czujnik UV** mierzy światło ultrafioletowe, czyli tę część światła słonecznego, która powoduje oparzenia. Ten to mała płytka z układem VEML6070, który zlicza światło UV padające na jego małe okienko i podaje wynik jako liczbę. Wyższa liczba oznacza wyższy indeks UV.

Jego piny to VIN, GND, SCL, SDA i ACK. Rozmawia przez I2C, używając adresów 0x38 i 0x39. Ta płytka nie ma rezystorów podciągających, więc SDA i SCL potrzebują po rezystorze do zasilania (zwykle 4,7 kΩ). Czas całkowania, ustawiany poleceniem z płytki, to czas, przez jaki układ zlicza przy każdym odczycie: dłuższy czas daje większe, czulsze odczyty, ale wolniej. ACK to wyjście alarmowe, które możesz zostawić niepodłączone.

Używa się go w stacjach pogodowych i noszonych miernikach UV, żeby ostrzec, kiedy czas poszukać cienia.
