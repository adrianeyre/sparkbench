<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SGP30** mówi, jak świeże jest powietrze. Ma maleńką gorącą płytkę, której opór zmienia się, gdy dotykają jej gazy. Z tego szacuje dwie liczby: eCO₂, równoważny poziom dwutlenku węgla w ppm (około 400 na dworze, ponad 1000 w dusznym pokoju), i TVOC, sumę innych gazów, takich jak zapachy i rozpuszczalniki, w ppb.

Ma cztery piny: VIN, GND, SCL i SDA, ze stabilizatorem dla 3,3 V lub 5 V. Odpowiada pod adresem I2C 0x58. Gorąca płytka pobiera około 48 mA, znacznie więcej niż większość czujników.

Gdy płytka go uruchomi, SGP30 przez pierwsze 15 sekund odczytuje stałe 400 ppm i 0 ppb, gdy płytka się rozgrzewa. Potem należy go odczytywać raz na sekundę, by mógł śledzić, jak wygląda czyste powietrze.
