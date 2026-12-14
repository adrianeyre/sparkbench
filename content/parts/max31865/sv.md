<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX31865** läser en **PT100**-givare: en tunn platinatråd vars resistans är 100 Ω vid 0 °C och stiger ungefär 0,39 Ω för varje grad. Chipet skickar en liten ström genom givaren och jämför den med ett noggrant referensmotstånd på 430 Ω, och skickar sedan kvoten via SPI som ett 15-bitars tal. Det är noggrant på en bråkdel av en grad från −200 till 550 °C.

Kortet har VIN, GND, 3V3 (utgången från dess egen spänningsregulator), CLK, SDO, SDI och CS, plus DRDY, som går låg när ett värde är klart. Givaren sätts i den gröna skruvplinten med två, tre eller fyra trådar: tala om för biblioteket hur många. En omvandling tar ungefär 60 ms. Om givaren lossnar talar felregistret om det.

Den passar för noggranna termometrar för bryggning, matlagning, ugnar och naturvetenskapliga experiment.
