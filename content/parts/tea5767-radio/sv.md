<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TEA5767-modulen** är en **FM-radio** som ett kort ställer in via **I2C**, på adressen **0x60**. För att ställa in den skriver Programmet **5 byte** med frekvensen (som ett PLL-tal) och inställningar som ljud av och mono; det finns inga register att peka på. Genom att läsa tillbaka 5 byte får det veta om radion är inställd, **signalnivån** (0–15) och om stationen sänder i **stereo**.

Här hör den några låtsasstationer i FM-bandet, 87,5–108 MHz. Ställ in nära en så hoppar nivån upp; mellan stationerna finns bara svagt brus. En sökning hittar nästa station av sig själv.

Den drivs med **3,3 V eller 5 V**, med sin hörlursförstärkare och antennkontakt på kortet. Den passar för bordsradioapparater och mottagare med en skärm och knappar för att ställa in.
