<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **APA102-LED-stripe** er en rekke farge-LED-er, hver med sin egen bitte lille brikke. I motsetning til en stripe av WS2812B-typen har den to inngangsledninger: **CI**, en klokke, og **DI**, dataene. Det gjør den til SPI: hver bit leses når klokken tikker, så tidsstyringen trenger ikke være nøyaktig, og LED-ene kan oppdateres veldig raskt.

En ramme starter med 32 nullbiter. Så tar hver LED 32 bit: en lysstyrke fra 0 til 31, deretter blått, grønt og rødt. Den første LED-en beholder den første pakken og sender resten videre.

Lange striper trekker mye strøm, så gi dem sin egen 5 V-forsyning og koble jorda dens til kortets jord.

Den brukes til raske lyseffekter og skjermer som bruker etterbilder i øyet (persistence of vision).
