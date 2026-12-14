<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS3200** to czujnik koloru, który odpowiada falą prostokątną na pinie OUT. Im jaśniejsze światło przez wybrany filtr, tym wyższa częstotliwość. Płytka mierzy ją za pomocą `pulseIn`, a Ty możesz ją obejrzeć na oscyloskopie.

Piny S2 i S3 wybierają filtr: oba niskie dla czerwonego, niski i wysoki dla niebieskiego, wysoki i niski dla przezroczystego (bez filtra), oba wysokie dla zielonego. Piny S0 i S1 skalują częstotliwość: oba niskie wyłączają wyjście, potem 2%, 20% lub 100% pełnej prędkości. OE w stanie niskim włącza wyjście.

Siedzi na kwadratowej płytce z układem czujnika pośrodku i czterema białymi diodami LED dookoła, które oświetlają to, co jest przed nim. Nadaje się do maszyn sortujących kolory i robotów podążających za linią, które odróżniają kolory.
