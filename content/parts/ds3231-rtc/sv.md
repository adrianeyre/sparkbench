<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS3231** är en exakt realtidsklocka. Liksom DS1307 håller den reda på datum och tid och talar om dem för ett kort via I2C på adress 0x68, och ett CR2032-knappcellsbatteri håller den igång när strömmen är av. Kristallen sitter inne i chippet och hålls exakt när temperaturen ändras, så den går fel med bara ungefär en minut om året.

Den har också en termometer, som läses i kvarts grader, och två alarm. När ett alarms tid kommer går dess INT/SQW-stift LOW tills Programmet nollställer det, vilket kan väcka ett kort eller starta en summer. Inställt åt andra hållet ger samma stift en fyrkantvåg i stället. 32K-stiftet ger en jämn 32,768 kHz.

Den går på 3,3 V eller 5 V. Utan cellen glömmer den tiden vid ett strömavbrott och säger till: `lostPower()` är sant tills ett Program ställer tiden igen.

Den passar för exakta klockor, väckarklockor och dataloggar som tidsstämplar varje avläsning.
