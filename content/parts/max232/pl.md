<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX232** to układ, który pozwala płytce rozmawiać ze starym portem szeregowym RS-232. Linia szeregowa płytki ma 0 V i 5 V. Linia RS-232 waha się od około −8 V do +8 V i jest odwrócona: w spoczynku ma −8 V.

Układ wytwarza te wysokie napięcia z 5 V. Używa czterech kondensatorów 1 µF jako pompy ładunku. Daj je na C1+ i C1−, C2+ i C2−, V+ i V−.

T1IN przyjmuje TX płytki, a T1OUT wysyła go dalej jako RS-232. R1IN przyjmuje linię RS-232, a R1OUT podaje ją do RX płytki.

Dwa układy MAX232 połączone ze sobą pozwalają dwóm płytkom rozmawiać przez długi kabel.
