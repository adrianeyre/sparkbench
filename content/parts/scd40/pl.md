<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SCD40** to maleńki czujnik CO₂, który mierzy prawdziwy dwutlenek węgla dźwiękiem: impuls światła ogrzewa CO₂ w jego komorze, a maleńki mikrofon to słyszy (pomiar fotoakustyczny). Mierzy też temperaturę i wilgotność, a odczytuje od 400 do 2000 ppm.

Siedzi na małej płytce z VIN, GND, SCL i SDA i rozmawia przez I2C pod adresem 0x62, z bajtem sumy kontrolnej po każdym słowie. Włącz pomiar okresowy, a co 5 sekund da nowy odczyt; zanim go odczytasz, zapytaj, czy dane są gotowe.

Nadaje się do małych monitorów CO₂ do sypialni i klas.
