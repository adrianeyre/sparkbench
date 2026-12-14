<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **BCD-tumhjulsomkopplare** visar en siffra från 0 till 9. Klicka på + eller − för att ändra den. Dess fyra ben ger siffran som ett binärt tal: ben 1, ben 2, ben 4 och ben 8.

Varje bit som är på kopplar sitt ben till det gemensamma benet C. Koppla C till GND och använd INPUT_PULLUP, så att en bit som är på läses som LOW.

Lägg ihop värdena för benen som läses som LOW för att få siffran. För 6 läses ben 2 och 4 som LOW.
