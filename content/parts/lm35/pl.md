<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LM35** to czujnik temperatury w trzynóżkowej obudowie TO-92. Jego wyjście, **VOUT**, to **10 mV na każdy stopień Celsjusza**: 0,25 V przy 25 °C i 1 V przy 100 °C. Bez kalibracji i bez biblioteki: odczytaj go przez `analogRead` i pomnóż.

Gdy płaska strona jest zwrócona ku tobie, nóżki to **+VS**, **VOUT** i **GND**. Działa od 4 do 30 V i pobiera tylko około 60 µA, więc prawie się nie nagrzewa. Podłączony w ten prosty sposób mierzy od około 2 °C do 150 °C.

Na płytce 5 V każdy krok 10-bitowego przetwornika ADC to około 0,5 °C.
