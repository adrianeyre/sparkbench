<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TMC2208** to prawie bezgłośny sterownik silnika krokowego. Pasuje do tego samego gniazda StepStick co A4988.

VIO przyjmuje 3,3 V lub 5 V z płytki. VM przyjmuje zasilanie silnika, do 36 V. EN w stanie niskim go włącza.

Każdy impuls na STEP przesuwa silnik o jeden mikrokrok. DIR ustala kierunek obrotu.

MS1 i MS2 wybierają 8, 2, 4 lub 16 mikrokroków na każdy krok. Gdy oba są w stanie niskim, używa 8.
