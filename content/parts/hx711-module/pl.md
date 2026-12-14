<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HX711** to wzmacniacz i przetwornik stworzony do czujników tensometrycznych. Sygnał z takiego czujnika jest maleńki, około jednej tysięcznej zasilania przy pełnym obciążeniu, więc HX711 wzmacnia go 128 razy i zamienia na 24-bitową liczbę.

Rozmawia z płytką po dwóch własnych przewodach, nie przez I2C: płytka wysyła impulsy na **SCK** i odczytuje każdy bit na **DT**. Kanał A (A+ i A−) czyta ze wzmocnieniem 128 lub 64, kanał B (B+ i B−) ze wzmocnieniem 32. Robi 10 odczytów na sekundę. **E+** i **E−** zasilają mostek czujnika.

To serce wag kuchennych, bagażowych i wag do uli.
