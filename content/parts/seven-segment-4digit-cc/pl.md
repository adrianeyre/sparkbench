<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**4-cyfrowy wyświetlacz 7-segmentowy** ma cztery cyfry w jednym bloku, na zaledwie 12 pinach. W tej wersji ze wspólną katodą każda cyfra ma własny wspólny pin (od D1 do D4), połączony z katodami jej ośmiu diod LED. Piny segmentów (od a do g i dp) są wspólne dla wszystkich czterech cyfr.

Dlatego nie zapalisz wszystkich czterech cyfr naraz z różnymi liczbami. Zamiast tego używasz **multipleksowania**: ściągnij pin jednej cyfry w stan niski, ustaw segmenty jej liczby, poczekaj kilka milisekund i przejdź do następnej cyfry. Gdy robisz to dość szybko, oko łączy błyski i wszystkie cztery cyfry wydają się świecić. Nazywa się to bezwładnością wzroku.

Daj rezystor na każdym pinie segmentu, a nie na pinach cyfr, żeby każdy segment dostawał ten sam bezpieczny prąd. Każda cyfra świeci tylko przez jedną czwartą czasu, więc wygląda trochę ciemniej niż pojedyncza cyfra.

Używa się go w zegarach, minutnikach i licznikach.
