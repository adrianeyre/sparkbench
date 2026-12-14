<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **CD4040** ist ein 12-stufiger Binärzähler. Er zählt jedes Mal, wenn CLK von high auf low geht.

Q1 ändert sich bei jedem Zählschritt, Q2 bei jedem zweiten, Q3 bei jedem vierten und so weiter bis Q12. Lies Q1 bis Q12 als Binärzahl, und du bekommst den Zählerstand, bis 4095.

Jeder Ausgang ist halb so schnell wie der davor, deshalb kann er auch einen Takt verlangsamen: Q4 ist der Takt ÷ 16.

Ein high an RST setzt ihn zurück auf 0. Er ist ein CMOS-Chip, der mit 3 V bis 15 V läuft. Lege Eingänge, die du nicht nutzt, an −.
