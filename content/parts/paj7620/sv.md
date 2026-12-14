<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PAJ7620** är en gestsensor. En infraröd lysdiod lyser upp din hand och en pytteliten kamera med en egen processor tittar på den, ungefär 5 till 15 cm bort. Den känner igen nio gester: upp, ner, vänster, höger, närmare, längre bort, en cirkel medurs, en cirkel moturs och en vinkning.

Kortet har fem stift: VCC, GND, SCL, SDA och INT. Dess spänningsregulator gör att det kan gå på 3,3 V eller 5 V. Den svarar på I2C-adress 0x73, och INT går låg varje gång den ser en gest, så att kortet kan fråga vilken.

Den passar för beröringsfria strömbrytare, lampor och musikspelare som du styr genom att vinka med handen.
