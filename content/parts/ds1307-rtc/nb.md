<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS1307** er en sanntidsklokke: en brikke som teller sekunder, minutter, timer, dager, måneder og år, og forteller et kort dato og klokkeslett over I2C på adresse 0x68. Klokken til et kort starter fra null hver gang det slås på. Denne går videre.

Den sitter på et lite blått kort med holder til et CR2032-knappcelle. Mens kortet har strøm, går klokken på VCC. Når strømmen går, fortsetter den på cellen, så tiden stemmer fortsatt når du slår på igjen. Ta ut cellen (slå av **Knappcelle satt inn**), og tiden går tapt ved hvert strømbrudd: klokken starter på nytt, stoppet, 1. januar 2000, til et program stiller den.

I simulatoren starter klokken på ekte dato og klokkeslett når kjøringen starter, og teller i kjøringens hastighet. SQW-pinnen kan gi en firkantbølge, 1 Hz for et tikkende kolon på en urskive. Den trenger omtrent 5 V: under 1,25 ganger 3 V-cellen (omtrent 3,75 V) bytter den til cellen og slutter å svare, så en 3,3 V-forsyning er ikke nok.

Den passer til klokker, tidtakere og datalogger som må huske tiden når strømmen er koblet fra.
