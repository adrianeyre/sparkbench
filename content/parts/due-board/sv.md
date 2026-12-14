<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i Due-stil** är ett stort, snabbt kort byggt kring SAM3X8E, ett 32-bitars ARM-chip som går på 84 MHz. Det har samma stiftlayout som kortet i Mega-stil, men det går på **3,3 V**: en 5 V-signal på ett stift skadar det.

Det har 12 analoga ingångar, A0 till A11, och två **DAC**-stift, DAC0 och DAC1. En DAC (digital-till-analog-omvandlare) ger en äkta, stadig spänning, inte en PWM-puls: analogWrite på ett DAC-stift ställer in en nivå mellan ungefär 0,55 V och 2,75 V.

Dess inbyggda USB-port låter det fungera som tangentbord eller mus. Driv det från USB eller med 7–12 V på VIN.
