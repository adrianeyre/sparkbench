<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DFPlayer Mini** er en liten MP3-spiller. Den spiller nummererte spor fra et microSD-kort og har en 3 W forsterker innebygd, så en liten høyttaler kobles rett mellom SPK_1 og SPK_2. Et kort styrer den over seriell på 9600 baud, med 10-byte kommandoer som «spill spor 3» eller «volum 20». Spilleren svarer, for eksempel når et spor er ferdig. BUSY er LOW mens et spor spilles.

Her har kortet melodiene til appen som spor 1, 2, 3 og så videre, og de spilles som firkantbølge-toner gjennom høyttaleren. Fjern haken for **microSD-kort satt inn** i innstillingene for å se hva et program gjør når kortet mangler. IO_1 og IO_2 hopper til forrige og neste spor når du kort kobler dem til GND.

Den går på 3,2 V til 5 V. Med et 5 V-kort setter du en 1 kΩ motstand i linjen fra kortets TX til spillerens RX. Uten den kan spilleren plukke opp støy fra kortet, som du hører som sus.
