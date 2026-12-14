<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC165** to rejestr przesuwny, który odczytuje osiem wejść przez trzy piny płytki. Ściągnięcie SH/LD̄ do stanu niskiego kopiuje poziomy na A do H do układu w tej samej chwili. Gdy SH/LD̄ znów jest wysoki, każde narastające zbocze na CLK przesuwa każdy bit o jedno miejsce w stronę QH, więc płytka odczytuje je jeden po drugim na jednym pinie.

To szesnastopinowy układ zasilany od 2 do 6 V. CLK INH musi być w stanie niskim, by zegar działał; Q̄H daje ten sam bit zanegowany. SER wypełnia rejestr od drugiego końca: połącz go z QH drugiego 74HC165, a płytka odczyta szesnaście wejść naraz.

Każde wejście potrzebuje określonego poziomu, więc przyciski idą z rezystorem podciągającym lub ściągającym. Nadaje się do paneli przycisków, ustawień przełączników DIP i klawiatur. W C `shiftIn` odczytuje bajt; w MicroPythonie taktujesz go przez `machine.Pin`.
