<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **HX711** ist ein Verstärker und Wandler für Wägezellen. Der Ausgang einer Wägezelle ist winzig, bei voller Last etwa ein Tausendstel ihrer Versorgung, daher verstärkt der HX711 ihn 128-fach und macht daraus eine 24-Bit-Zahl.

Er spricht mit einem Board über zwei eigene Drähte, nicht I2C: Das Board pulst **SCK** und liest jedes Bit an **DT**. Kanal A (A+ und A−) liest mit einer Verstärkung von 128 oder 64, Kanal B (B+ und B−) mit 32. Er macht 10 Messungen pro Sekunde. **E+** und **E−** versorgen die Brücke der Wägezelle.

Er ist das Herz von Küchenwaagen, Kofferwaagen und Bienenstockwaagen.
