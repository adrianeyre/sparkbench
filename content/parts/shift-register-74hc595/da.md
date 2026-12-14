<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595** er et skifteregister, der gør tre pins på kortet til otte udgange. Kortet sender en byte én bit ad gangen: Det sætter SER høj eller lav og pulser derefter SRCLK, og hver puls flytter hver bit ét sted. Når alle otte er inde, kopierer en puls på RCLK dem til udgangene QA til QH i samme øjeblik, så LED'erne aldrig flimrer, mens den næste byte går ind.

Den er en chip med 16 ben. VCC og GND forsyner den med 2 til 6 V. OĒ skal være lav, for at udgangene virker, og SRCLR̄ skal være høj, ellers holdes registret tomt. QH' er den bit, der falder af enden: Forbind den til SER på en anden 74HC595, clock begge sammen, og tre pins driver seksten udgange, eller flere med flere chips.

Hver udgang kan drive en LED gennem en modstand. Den passer til rækker af LED'er, 7-segment-cifre, LED-søjlediagrammer og relæprint. I C sender `shiftOut` en byte; i MicroPython gør driveren `sr_74hc595_bitbang` det.
