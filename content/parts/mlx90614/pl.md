<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MLX90614** to termometr na podczerwień: mierzy temperaturę tego, na co jest skierowany, bez dotykania, od −70 do 380 °C, a także własną temperaturę (pokoju). Patrzy przez małe okienko na górze okrągłej metalowej puszki, z polem widzenia około 90°, więc podejdź blisko do małych przedmiotów.

Siedzi na małej płytce (często z napisem GY-906) z czterema pinami: VIN, GND, SCL i SDA. Rozmawia przez I2C pod adresem 0x5A, wiadomościami SMBus z bajtem kontrolnym (PEC) na końcu. Odczyty są gotowe ćwierć sekundy po włączeniu zasilania.

Nadaje się do termometrów na czoło, sprawdzania kubka albo kaloryfera i szukania gorących miejsc w obwodzie.
