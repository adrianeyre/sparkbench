<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SHT31** mierzy temperaturę i wilgotność i jest jednym z dokładniejszych tanich czujników: około ±0,3 °C i ±2 % wilgotności. Wysyła każdy odczyt z sumą kontrolną, więc płytka może poznać, czy wiadomość została po drodze zniekształcona.

Siedzi na małej niebieskiej płytce z VIN, GND, SCL, SDA, AD i AL. Stabilizator pozwala mu działać na 3,3 V lub 5 V. Mówi przez I2C pod adresem 0x44, albo 0x45, jeśli podłączysz AD do stanu wysokiego, więc dwa mogą dzielić jedną magistralę. AL to wyjście alarmowe, dla którego płytka może ustawić progi.

W środku jest mała grzałka. Włącz ją, a odczyt rośnie o kilka stopni: służy do wysuszenia czujnika po pobycie w bardzo wilgotnym powietrzu.
