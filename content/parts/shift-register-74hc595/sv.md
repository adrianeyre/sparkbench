<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595** är ett skiftregister som gör tre stift på kortet till åtta utgångar. Kortet skickar en byte en bit i taget: det sätter SER högt eller lågt och pulsar sedan SRCLK, och varje puls flyttar varje bit ett steg framåt. När alla åtta är inne kopierar en puls på RCLK dem till utgångarna QA till QH i samma ögonblick, så lysdioderna aldrig flimrar medan nästa byte läses in.

Det är ett 16-poligt chip. VCC och GND matar det med 2 till 6 V. OĒ måste vara låg för att utgångarna ska fungera, och SRCLR̄ måste vara hög, annars hålls registret tomt. QH' är biten som faller av i änden: koppla den till SER på ett andra 74HC595, klocka båda tillsammans, och tre stift styr sexton utgångar, eller fler med fler chip.

Varje utgång kan driva en lysdiod genom ett motstånd. Det passar för rader av lysdioder, 7-segmentsiffror, LED-stapeldiagram och reläkort. I C skickar `shiftOut` en byte; i MicroPython gör drivrutinen `sr_74hc595_bitbang` det.
