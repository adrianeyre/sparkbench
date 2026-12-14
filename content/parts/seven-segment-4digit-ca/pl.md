<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**4-cyfrowy wyświetlacz 7-segmentowy** ma cztery cyfry w jednym bloku, na zaledwie 12 pinach. W tej wersji ze wspólną anodą każda cyfra ma własny wspólny pin (od D1 do D4), połączony z anodami jej ośmiu diod LED. Piny segmentów (od a do g i dp) są wspólne dla wszystkich czterech cyfr.

To różnica w stosunku do wersji ze wspólną katodą: tutaj cyfrę wybiera się, ustawiając jej pin w stan **wysoki**, a segment świeci, gdy jego pin jest w stanie **niskim**. Program napisany dla jednej nie pokaże poprawnie na drugiej, dopóki poziomy nie zostaną zamienione.

Żeby pokazać cztery różne cyfry, użyj **multipleksowania**: wybierz jedną cyfrę, ustaw jej segmenty, poczekaj kilka milisekund i przejdź dalej. Gdy robisz to dość szybko, oko łączy je w stałą liczbę. Na każdym pinie segmentu daj rezystor.

Używa się go w zegarach, minutnikach i licznikach.
