<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Modulen **MQ-3** har en gassensor som känner **alkoholånga**. Inne under nätkåpan hettas en pärla av tenndioxid upp till några hundra grader; ju mer av gasen i luften, desto lägre motstånd. Den känner av från cirka 0,05 till 10 mg/L alkohol i luft.

Modulen har fyra stift: **VCC** (5 V), **GND**, **AO** och **DO**. **AO** är spänningen över ett lastmotstånd i serie med sensorn, så den stiger när gasen stiger: läs den med `analogRead`. **DO** går låg när AO passerar nivån som ställts med den blå ratten, för ett enkelt larm utan program.

Värmaren drar cirka 150 mA, för mycket för ett korts 3,3 V-stift, och behöver cirka 10 s för att värmas upp: till dess läser AO högt. Alkoholmätare för utandningsluft använder samma sensor, med kalibrering mot kända prover. Använd den för alkomätarprojekt och för att känna av utspilld sprit.
