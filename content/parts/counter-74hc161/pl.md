<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC161** to 4-bitowy licznik dwójkowy. Q0 do Q3 podają stan licznika, od 0 do 15.

Liczy, gdy CP przechodzi ze stanu niskiego w wysoki, ale tylko wtedy, gdy CEP i CET są oba w stanie wysokim. Wszystkie cztery bity zmieniają się w tej samej chwili.

Stan niski na MR̄ od razu go zeruje. Stan niski na PĒ wczytuje liczbę z D0 do D3 przy następnym takcie zegara. TC przechodzi w stan wysoki przy 15, gotowy taktować następny układ.

Działa od 2 V do 6 V. Nieużywane wejścia podłącz do + lub −.
