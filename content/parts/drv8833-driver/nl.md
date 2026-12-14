<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **DRV8833** is een klein printje met twee H-bruggen. Hij kan twee kleine gelijkstroommotoren laten draaien, of één stappenmotor, op 2,7 V tot 10,8 V.

Elke motor heeft twee ingangen. Eén hoog en één laag laat de motor de ene kant op draaien. Verwissel ze en hij draait de andere kant op. Allebei laag laat hem uitlopen, en allebei hoog remt hem af.

Voor de snelheid stuur je PWM naar één ingang en houd je de andere laag.

EEP moet hoog zijn, anders slaapt de chip. Elke uitgang geeft tot ongeveer 1,5 A.
