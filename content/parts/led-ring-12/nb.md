<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **RGB LED-ringen** har 12 fargede LED-er i en sirkel. Hver LED har en bitte liten brikke inni (WS2812B-stil), så du kan gi hver LED sin egen farge.

Kortet sender alle fargene nedover én datatråd til DIN. Hver LED beholder sin egen farge og sender resten videre gjennom DOUT, så ringer og stripper kan kobles i kjede.

Hver LED trekker opptil 60 mA ved full hvit. En liten motstand (300 til 500 Ω) i datatråden og en stor kondensator over strømmen hjelper den å virke pålitelig. Den går på 5 V.
