<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **BTS7960**-kort är en stor H-brygga för en stor DC-motor. Den klarar upp till 43 A och 27 V, så den har en kylfläns.

Sätt R_EN och L_EN höga för att slå på den. Skicka PWM till RPWM för att driva åt ena hållet, med LPWM låg. Skicka PWM till LPWM för att driva åt andra hållet.

VCC är logikmatningen på 5 V från kortet. B+ och B− tar emot motorbatteriet. M+ och M− går till motorn.

Utan 5 V på VCC gör kortet ingenting alls.
