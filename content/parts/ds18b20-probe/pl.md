<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS18B20** to cyfrowy układ termometru, tu zamknięty w rurce ze stali nierdzewnej na wodoodpornym kablu, dzięki czemu może leżeć w wodzie, ziemi albo zamrażarce. Mierzy od −55 do 125 °C, z dokładnością ±0,5 °C, w krokach od 0,5 °C do 0,0625 °C, zależnie od wybranej rozdzielczości.

Mówi po magistrali **1-Wire**: jeden przewód danych **DQ** (żółty), plus **VDD** (czerwony) i **GND** (czarny). Płytka zaczyna każdą wiadomość impulsem reset, a każda sonda ma własny 64-bitowy kod ROM, więc wiele sond może dzielić jeden pin. DQ potrzebuje rezystora podciągającego **4,7 kΩ** do zasilania: sonda i płytka tylko ściągają linię do stanu niskiego.

Pełny 12-bitowy odczyt trwa 750 ms. Jeśli odczytasz przed zleceniem konwersji, dostaniesz 85 °C, czyli wartość, z którą układ się włącza.
