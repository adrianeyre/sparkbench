<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LM317** to stabilizator, który możesz ustawić. Utrzymuje 1,25 V między nóżkami OUT i ADJ. Dwa rezystory ustalają napięcie, które dostajesz.

Daj R1, około 240 Ω, od OUT do ADJ. Daj R2 od ADJ do masy. Wtedy OUT to 1,25 V razy (1 + R2 / R1). Z R2 równym 720 Ω dostajesz 5 V.

Napięcie wejściowe musi być o około 2 V wyższe niż wyjściowe. Jeśli nie jest, napięcie wyjściowe spada. Układ ogranicza też swój prąd do około 2 A. Jeśli za bardzo się nagrzeje, przycisza się, aż ostygnie.

Jego nóżki to ADJ, OUT i IN, a to nie jest kolejność z 7805. Użyjesz go do zasilacza laboratoryjnego, który możesz podkręcać i skręcać.
