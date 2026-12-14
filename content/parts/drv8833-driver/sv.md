<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **DRV8833** är ett litet kort med två H-bryggor. Den kan driva två små DC-motorer, eller en stegmotor, från 2,7 V till 10,8 V.

Varje motor har två ingångar. En hög och en låg vrider motorn åt ena hållet. Byt plats på dem så vrider den åt andra hållet. Båda låga låter den rulla fritt, och båda höga bromsar den.

För fart, skicka PWM till en ingång och håll den andra låg.

EEP måste vara hög, annars sover chipet. Varje utgång ger upp till ungefär 1,5 A.
