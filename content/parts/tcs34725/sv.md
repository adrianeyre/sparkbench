<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS34725** är en färgsensor. Bakom dess lilla fönster finns fotodioder med röda, gröna och blå filter och en utan filter (klar). Den räknar ljuset var och en får och skickar de fyra värdena till ett kort via I2C, på adress 0x29.

Den sitter på ett litet kort med en vit LED bredvid sensorn. LED:en lyser upp det du håller framför den, så färger läses lika i en mörk låda; dra LED-pinnen låg för att slå av den. Du kan ställa in förstärkningen (1×, 4×, 16× eller 60×) och hur länge den samlar ljus (2,4 ms till 614 ms). Dess INT-pinne kan gå låg när ljuset lämnar ett intervall du ställt in.

Den passar för färgsorterare, färgmatchningsspel och lampor som kopierar färgen på ett kort.
