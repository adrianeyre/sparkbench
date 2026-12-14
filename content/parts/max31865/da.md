<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX31865** aflæser en **PT100**-føler: en tynd platintråd, hvis modstand er 100 Ω ved 0 °C og stiger ca. 0,39 Ω for hver grad. Chippen sender en lille strøm gennem føleren og sammenligner den med en nøjagtig referencemodstand på 430 Ω og sender så forholdet over SPI som et 15-bit tal. Det er nøjagtigt til en brøkdel af en grad fra −200 til 550 °C.

Printet har VIN, GND, 3V3 (udgangen fra dets egen regulator), CLK, SDO, SDI og CS plus DRDY, som går lav, når en måling er klar. Føleren sættes i den grønne skrueterminal med to, tre eller fire ledninger: fortæl biblioteket hvor mange. En omsætning tager ca. 60 ms. Hvis føleren falder ud, siger fejlregistret det.

Den passer til nøjagtige termometre til brygning, madlavning, ovne og naturfagsforsøg.
