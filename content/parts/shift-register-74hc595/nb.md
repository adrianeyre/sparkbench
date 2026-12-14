<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595** er et skiftregister som gjør tre pinner på kortet om til åtte utganger. Kortet sender en byte én bit om gangen: det setter SER høy eller lav, og pulser så SRCLK, og hver puls flytter hver bit ett steg videre. Når alle åtte er inne, kopierer en puls på RCLK dem til utgangene QA til QH i samme øyeblikk, så LED-ene aldri flimrer mens neste byte går inn.

Det er en 16-pinners brikke. VCC og GND forsyner den med 2 til 6 V. OĒ må være lav for at utgangene skal virke, og SRCLR̄ må være høy, ellers holdes registeret tomt. QH' er biten som faller av enden: koble den til SER på en andre 74HC595, klokk begge sammen, og tre pinner driver seksten utganger, eller flere med flere brikker.

Hver utgang kan drive en LED gjennom en motstand. Den passer til rader med LED-er, 7-segment-sifre, LED-stolper og relékort. I C sender `shiftOut` en byte; i MicroPython gjør driveren `sr_74hc595_bitbang` det.
