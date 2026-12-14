<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TMC2208** är en stegmotordrivare som är nästan helt tyst. Den passar i samma StepStick-sockel som en A4988.

VIO tar emot kortets 3,3 V eller 5 V. VM tar emot motormatningen, upp till 36 V. EN låg slår på den.

Varje puls på STEP flyttar motorn ett mikrosteg. DIR bestämmer åt vilket håll den vrider.

MS1 och MS2 väljer 8, 2, 4 eller 16 mikrosteg för varje steg. Med båda låga använder den 8.
