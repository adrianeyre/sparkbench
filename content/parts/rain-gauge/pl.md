<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Deszczomierz korytkowy** mierzy opady deszczu. Lejek skapuje deszcz do małej huśtawki z korytkiem po każdej stronie. Gdy jedno napełni się 0,2794 mm deszczu, przechyla się, opróżnia i podstawia drugie pod lejek, a magnes na huśtawce na chwilę zwiera kontaktron.

Ma dwa przewody, A i B: dwa końce kontaktronu. Podłącz jeden do pinu płytki ustawionego jako INPUT_PULLUP, a drugi do GND, i licz każdy krótki impuls LOW, najlepiej przerwaniem: opady w mm = przechyły × 0,2794.

Ustaw **Opady deszczu** w mm/h podczas Uruchomienia; ulewny deszcz to 10 mm/h albo więcej.
