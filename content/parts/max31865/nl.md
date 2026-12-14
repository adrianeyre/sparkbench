<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MAX31865** leest een **PT100**-sonde: een dun platinadraadje waarvan de weerstand 100 Ω is bij 0 °C en ongeveer 0,39 Ω stijgt voor elke graad. De chip stuurt een kleine stroom door de sonde en vergelijkt die met een nauwkeurige referentieweerstand van 430 Ω, en stuurt de verhouding dan via SPI als een 15-bits getal. Dat is tot op een fractie van een graad nauwkeurig, van −200 tot 550 °C.

Het printje heeft VIN, GND, 3V3 (de uitgang van zijn eigen spanningsregelaar), CLK, SDO, SDI en CS, plus DRDY, die laag wordt als een meting klaar is. De sonde gaat in het groene schroefklemmetje met twee, drie of vier draden: vertel de bibliotheek welke. Een omzetting duurt ongeveer 60 ms. Als de sonde losraakt, meldt het foutregister dat.

Hij past bij nauwkeurige thermometers voor brouwen, koken, ovens en wetenschappelijke proeven.
