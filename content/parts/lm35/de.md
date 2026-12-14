<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **LM35** ist ein Temperatursensor im dreibeinigen TO-92-Gehäuse. Sein Ausgang **VOUT** liefert **10 mV pro Grad Celsius**: 0,25 V bei 25 °C und 1 V bei 100 °C. Keine Kalibrierung und keine Bibliothek: Lies ihn mit `analogRead` und multipliziere.

Mit der flachen Seite zu dir sind die Beine **+VS**, **VOUT** und **GND**. Er läuft mit 4 bis 30 V und zieht nur etwa 60 µA, sodass er sich kaum selbst erwärmt. So einfach verdrahtet misst er von etwa 2 °C bis 150 °C.

An einer 5-V-Platine entspricht jede Stufe eines 10-Bit-ADC etwa 0,5 °C.
