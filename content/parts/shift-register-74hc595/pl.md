<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595** to rejestr przesuwny, który zamienia trzy piny płytki w osiem wyjść. Płytka wysyła bajt po jednym bicie: ustawia SER wysoko lub nisko, potem daje impuls SRCLK, a każdy impuls przesuwa każdy bit o jedno miejsce. Gdy wszystkie osiem jest w środku, impuls na RCLK kopiuje je na wyjścia QA do QH w tej samej chwili, więc diody LED nigdy nie migoczą, gdy wchodzi następny bajt.

To szesnastopinowy układ. VCC i GND zasilają go od 2 do 6 V. OĒ musi być w stanie niskim, by wyjścia działały, a SRCLR̄ musi być wysoki, inaczej rejestr jest trzymany pusty. QH' to bit, który wypada z końca: połącz go z SER drugiego 74HC595, taktuj oba razem, a trzy piny sterują szesnastoma wyjściami, albo więcej z większą liczbą układów.

Każde wyjście może zasilać diodę LED przez rezystor. Nadaje się do rzędów diod LED, cyfr 7-segmentowych, pasków LED i płytek z przekaźnikami. W C `shiftOut` wysyła bajt; w MicroPythonie robi to sterownik `sr_74hc595_bitbang`.
