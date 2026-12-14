<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Modulen **MQ-135** har en gassensor som känner **ammoniak, bensen, rök och koldioxid (CO2)**. Inne under nätkåpan hettas en pärla av tenndioxid upp till några hundra grader; ju mer av gasen i luften, desto lägre motstånd. Den känner av från cirka 10 till 1000 ppm ammoniak, och frisk luft läses som cirka 400 ppm CO2.

Modulen har fyra stift: **VCC** (5 V), **GND**, **AO** och **DO**. **AO** är spänningen över ett lastmotstånd i serie med sensorn, så den stiger när gasen stiger: läs den med `analogRead`. **DO** går låg när AO passerar nivån som ställts med den blå ratten, för ett enkelt larm utan program.

Värmaren drar cirka 150 mA, för mycket för ett korts 3,3 V-stift, och behöver cirka 20 s för att värmas upp: till dess läser AO högt. MQ135-biblioteket gör om avläsningen till en CO2-uppskattning: frisk utomhusluft är cirka 400 ppm, och över cirka 1000 ppm känns ett rum kvavt. Använd den för att se när ett rum behöver frisk luft.
