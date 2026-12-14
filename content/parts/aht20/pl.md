<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AHT20** to tani czujnik temperatury i wilgotności. Mierzy temperaturę z dokładnością około ±0,3 °C, a wilgotność około ±2 %, co w zupełności wystarcza dla pokoju, szafki czy doniczki.

Ma cztery piny: VIN, GND, SCL i SDA. Działa od 2,2 V do 5,5 V i zawsze odpowiada pod adresem I2C 0x38, więc na jednej magistrali może być tylko jeden. Płytka prosi go o pomiar, czeka około 80 ms, gdy ustawiona jest flaga zajętości, a potem odczytuje temperaturę i wilgotność razem.

Zastępuje starszy AHT10, a biblioteki do jednego zwykle działają z drugim.
