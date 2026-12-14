<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC4067** to szesnastokanałowy multiplekser analogowy, tu na małej płytce. Cztery linie adresowe, S0 do S3, wybierają jeden z kanałów C0 do C15 i łączą go z SIG, w obie strony. Jeden analogowy pin może wtedy odczytywać szesnaście pokręteł, suwaków lub czujników, jeden po drugim.

Płytka ma szesnaście pinów kanałów wzdłuż jednej krawędzi, a SIG, S3, S2, S1, S0, EN, VCC i GND wzdłuż drugiej. Działa od 2 do 6 V. EN musi być w stanie niskim, by jakikolwiek kanał był włączony. Każdy przełącznik ma około 70 Ω po włączeniu przy 5 V.

Aby odczytać kanał 5, ustaw S0 w stan wysoki, S1 niski, S2 wysoki i S3 niski (5 w zapisie dwójkowym), a potem odczytaj SIG.
