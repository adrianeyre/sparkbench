<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Sterownik silników krokowych A4988** to mała płytka, która steruje dwubiegunowym silnikiem krokowym, takim jak NEMA 17. Każdy impuls na STEP przesuwa silnik o jeden krok, a DIR ustala kierunek.

MS1, MS2 i MS3 wybierają mikrokroki: pełne, połówkowe, ćwiartkowe, ósemkowe lub szesnastkowe, dla płynniejszego ruchu. Mały regulator ustawia limit prądu, który chroni silnik. Logika jest zasilana z VDD, a silnik z VMOT, 8 do 35 V. Włączenie zasilania silnika bez zasilania logiki to błąd.

To sterownik w wielu drukarkach 3D i maszynach CNC.
