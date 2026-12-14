<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRF520-modulen** är en MOSFET på ett litet kort. Den kopplar en motor, en lampa eller en LED-slinga.

Koppla SIG till ett Ben på kortet och GND till GND. Koppla din matning till VIN och GND, och lasten till V+ och V−.

IRF520 behöver ungefär 5 V på SIG för att slå på helt. Från ett 3,3 V-kort slår den knappt på: bara några milliampere flyter och motorn rör sig knappt. För ett 3,3 V-kort, använd en MOSFET för logiknivå i stället.

Dess LED visar när SIG är på.
