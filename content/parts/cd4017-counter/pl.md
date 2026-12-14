<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4017** to licznik dziesiętny. Ma dziesięć wyjść, Q0 do Q9, i tylko jedno z nich jest naraz w stanie wysokim.

Za każdym razem, gdy CLK przechodzi ze stanu niskiego w wysoki, stan wysoki przesuwa się o jedno wyjście dalej. Po Q9 wraca do Q0. Daj diodę LED na każde wyjście, a światło biegnie wzdłuż rzędu. To jest „biegnące światło” z diod LED.

Ustaw CLK INH w stanie wysokim, żeby go zatrzymać. Stan wysoki na RST cofa go do Q0. Połącz Q5 z RST, a będzie liczył tylko do 4. CO jest w stanie wysokim dla stanów 0 do 4, więc może taktować drugi układ.

To układ CMOS. Działa od 3 V do 15 V i jest wolny, około 300 ns. Nieużywane wejścia podłącz do + lub −.
