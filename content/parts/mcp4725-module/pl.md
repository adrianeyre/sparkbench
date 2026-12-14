<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4725** to przetwornik cyfrowo-analogowy. Płytka wysyła mu liczbę od 0 do 4095 przez I2C, a **OUT** daje stałe napięcie od 0 V do napięcia zasilania w 4096 krokach. Przy 5 V każdy krok to około 1,2 mV.

Może też zapisać liczbę we własnej pamięci EEPROM. Wtedy przy każdym zasilaniu startuje z tym napięciem, zanim jakakolwiek płytka się do niego odezwie. Zapis trwa około 25 ms.

**A0** wybiera jeden z dwóch adresów: 0x62, gdy jest niski (tak jak zostawia go moduł), i 0x63, gdy jest HIGH. Moduł ma własne rezystory podciągające na SDA i SCL. Działa od 2,7 V do 5,5 V.

Służy do wytwarzania stałych napięć ustawionych, wolnych przebiegów i sygnałów testowych dla obwodów analogowych.
