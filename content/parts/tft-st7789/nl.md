<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **TFT-scherm** toont volledige kleuren. Dit is 1,3 inch breed, vierkant, met 240 bij 240 pixels op een IPS-paneel, dus het ziet er vanuit elke hoek scherp uit.

Het praat via SPI op SCL (de klok) en SDA (de data). DC zegt opdracht of data, en RES start het opnieuw op. Deze module heeft **geen CS-pin**, dus hij luistert altijd: hij kan zijn SPI-draden niet delen met een ander apparaat. BLK zet de achtergrondverlichting uit als hij laag getrokken wordt; open blijft hij aan.

Elke pixel is een 16-bits RGB565-kleur. IPS-panelen hebben de opdracht "invert" nodig om echte kleuren te tonen, en die stuurt de bibliotheek voor je.

Het wordt gebruikt voor heldere meters, horlogeschermen en plaatjes.
