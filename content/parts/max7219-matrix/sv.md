<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Den här **LED-matrisen** har 64 röda LED i en kvadrat på 8 gånger 8. Ett MAX7219-chip på kortet tänder dem, en rad i taget, snabbare än ögat kan se.

Den pratar via SPI på DIN, CLK och CS. Dess DOUT-pinne för vidare data till nästa modul, så du kan kedja fyra eller fler på rad. Kedjade moduler kan rulla ett meddelande från den ena till den andra.

Den används för rullande skyltar, ikoner och enkla spel.
