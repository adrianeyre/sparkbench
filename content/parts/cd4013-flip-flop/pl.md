<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4013** zawiera dwa przerzutniki D. Każdy z nich pamięta jeden bit.

Gdy CLK przechodzi ze stanu niskiego w wysoki, Q kopiuje D. W każdej innej chwili Q zachowuje swoją wartość. Q̄ jest zawsze przeciwieństwem Q.

SET i RST działają od razu, bez zegara. Stan wysoki na SET ustawia Q w stan wysoki, a stan wysoki na RST w niski. Gdy ich nie używasz, trzymaj je na −.

Połącz Q̄ z D, a każdy impuls zegara przełączy Q. To dzieli zegar przez 2 albo tworzy przełącznik „wciśnij, żeby włączyć, wciśnij, żeby wyłączyć”. To układ CMOS, który działa od 3 V do 15 V.
