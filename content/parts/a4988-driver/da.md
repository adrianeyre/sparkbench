<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Stepmotordriveren A4988** er et lille print, der driver en bipolær stepmotor som NEMA 17. Hver puls på STEP flytter motoren ét trin, og DIR bestemmer retningen.

MS1, MS2 og MS3 vælger mikrotrin: hele, halve, kvarte, ottendedele eller sekstendedele trin, så bevægelsen bliver mere jævn. En lille justering sætter strømgrænsen for at beskytte motoren. Logikken får strøm på VDD og motoren på VMOT, 8 til 35 V. Det er en fejl at tænde for motorforsyningen uden logikforsyningen.

Den er driveren i mange 3D-printere og CNC-maskiner.
