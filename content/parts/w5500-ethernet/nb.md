<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**W5500-modulen** gir et kort kablet **Ethernet**. W5500-brikken gjør det vanskelige nettverksarbeidet selv; kortet snakker med den over **SPI** (SCK, MOSI, MISO og brikkevalget **SCS**), så hver modul på bussen trenger sin egen CS-pinne. Her kobler kabelen den til **late-som-nettverket**, der et Program kan be om en adresse og sende nettforespørsler som aldri forlater nettleseren din.

Brikken går på **3,3 V**: Gi den strøm fra **3.3V**-pinnen, eller fra **5V**, som dens egen regulator tar ned. Sett aldri 5 V på 3.3V-pinnen. Signalpinnene tåler fint et 5 V-kort. Den bruker omtrent 100 mA, mer enn mange deler.

Bruk stimulusen **Ethernet-kabel koblet til** for å trekke ut kabelen: Forbindelsen går ned, og forespørsler mislykkes. Den passer til værstasjoner, dataloggere og hjemmekontrollere koblet til en ruter.
