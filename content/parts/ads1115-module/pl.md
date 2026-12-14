<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADS1115** to przetwornik analogowo-cyfrowy z 16-bitowym wynikiem. Mierzy dowolne z czterech wejść, od **A0** do **A3**, względem masy albo jedno wejście względem drugiego, i wysyła wynik do płytki przez I2C.

Ustawienie wzmocnienia wybiera pełny zakres, od ±6,144 V do ±0,256 V, więc małe napięcia można mierzyć dokładnie. Wejście nigdy nie może przekroczyć napięcia zasilania ani spaść poniżej masy, niezależnie od wzmocnienia. Wykonuje od 8 do 860 przetworzeń na sekundę: im wolniej, tym mniej szumu.

**ADDR** ustala adres: otwarty lub do GND daje 0x48, do VDD 0x49, do SDA 0x4A, a do SCL 0x4B. **ALRT** może sygnalizować, że odczyt jest gotowy albo przekroczył próg. Moduł ma własne rezystory podciągające na SDA i SCL. Działa od 2 V do 5,5 V.

Służy do dokładnych odczytów z czujników, baterii i mostków oraz do dodawania wejść analogowych płytkom, które ich nie mają.
