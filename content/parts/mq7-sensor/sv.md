<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Modulen **MQ-7** har en gassensor som känner **kolmonoxid (CO)**. Inne under nätkåpan hettas en pärla av tenndioxid upp till några hundra grader; ju mer av gasen i luften, desto lägre motstånd. Den känner av från cirka 20 till 2000 ppm.

Modulen har fyra stift: **VCC** (5 V), **GND**, **AO** och **DO**. **AO** är spänningen över ett lastmotstånd i serie med sensorn, så den stiger när gasen stiger: läs den med `analogRead`. **DO** går låg när AO passerar nivån som ställts med den blå ratten, för ett enkelt larm utan program.

Värmaren drar cirka 150 mA, för mycket för ett korts 3,3 V-stift, och behöver cirka 30 s för att värmas upp: till dess läser AO högt. Den riktiga MQ-7 ska växla sin värmare mellan 5 V och 1,4 V; den här håller den på, som de flesta hobbymoduler används. Använd den som kolmonoxidvarning nära en panna eller ett värmeelement, aldrig som enda larm i ett hem.
