<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX31865** leser en **PT100**-føler: en tynn platinatråd med en motstand på 100 Ω ved 0 °C, som stiger omtrent 0,39 Ω for hver grad. Brikken sender en liten strøm gjennom føleren og sammenligner den med en nøyaktig referansemotstand på 430 Ω, og sender så forholdet over SPI som et 15-biters tall. Det er nøyaktig til en brøkdel av en grad fra −200 til 550 °C.

Kortet har VIN, GND, 3V3 (utgangen fra sin egen regulator), CLK, SDO, SDI og CS, pluss DRDY, som går lav når en måling er klar. Føleren går inn i den grønne skrueklemmen med to, tre eller fire ledninger: si fra til biblioteket hvor mange. En omforming tar omtrent 60 ms. Hvis føleren blir koblet fra, sier feilregisteret fra.

Den passer til nøyaktige termometre for brygging, matlaging, ovner og naturfagforsøk.
