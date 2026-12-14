<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ten **kompas w stylu QMC5883L** to trójosiowy magnetometr. Mierzy ziemskie pole magnetyczne, a z dwóch poziomych składowych płytka może obliczyć, w którą stronę zwrócony jest moduł: jego kierunek, od 0° (północ) przez 90° (wschód) dookoła.

Siedzi na małej płytce z pięciopinowym złączem: VCC, GND, SCL, SDA i DRDY. Odpowiada pod adresem I2C 0x0D, ma własny stabilizator i rezystory podciągające, więc działa od 3,3 V lub 5 V, a DRDY przechodzi w stan wysoki, gdy gotowy jest nowy odczyt. Starsze płytki mają HMC5883L, który odpowiada pod 0x1E i ma inną mapę rejestrów; większość sprzedawanych dziś modułów ma QMC5883L.

Trzymaj go poziomo, ze strzałką X wskazującą kierunek, którego azymut chcesz znać. Pobliskie silniki, magnesy i stal go zakłócają. Nadaje się do kierunku jazdy robota, cyfrowych kompasów i szukania północy.
