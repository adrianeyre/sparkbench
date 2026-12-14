<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595** er et skiftregister med lås (latch): en brikke med 16 pinner som gjør tre pinner om til åtte utganger. Du sender den en byte én bit om gangen. Hver stigende flanke på klokkepinnen (SRCLK) skifter inn datapinnen (SER), og en stigende flanke på låsepinnen (RCLK) kopierer alle åtte bitene til utgangene QA til QH på én gang.

Utgangsaktivering (OE) må være lav for at utgangene skal drive. QH' sender bitene videre til en ny 595, så du kan koble dem i kjede.

På motor shield holder den de åtte retningsbitene for de fire motorene, satt av `AFMotor`-biblioteket på pinne 8, 4 og 12.
