<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL335** to trójosiowy akcelerometr z wyjściami analogowymi. Każda z osi X, Y i Z to napięcie: **1,65 V**, gdy wzdłuż tej osi nic nie ciągnie, i **0,33 V więcej na każde g** (do ±3 g). Gdy leży płasko, Z czuje grawitację (1 g, czyli około 1,98 V), a X i Y pokazują 1,65 V.

Płytka GY-61 ma pięć pinów: VCC, X, Y, Z i GND. Dzięki stabilizatorowi działa od 3 V do 5 V. Płytka odczytuje każdą oś przez `analogRead`, więc nie trzeba żadnej biblioteki. Za każdym wyjściem stoi własny opór układu 32 kΩ.

Nadaje się do mierników przechyłu, czujników potrząsania i prostych kontrolerów do gier. Na robocie na Arenie czuje grawitację, gdy robot się przechyla.
