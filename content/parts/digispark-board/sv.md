<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i Digispark-stil** är ett pyttelitet kort byggt kring ATtiny85, ett chip med åtta stift. Det har inget USB-uttag: kortets ände är formad som en USB-kontakt, så det sätts direkt i en dator.

Det har sex stift, P0 till P5, och ingen serieport. I stället gör biblioteket DigiKeyboard det till ett **USB-tangentbord**: ett Program kan skriva text och trycka på tangenter på datorn. DigiKeyboard.delay väntar och håller samtidigt USB vid liv.

P3 och P4 bär USB-signalerna; P3 har en pull-up på 1,5 kΩ, så den läser HÖG när inget är anslutet. Dess lysdiod sitter på P1. Driv det från USB, eller med 7–16 V på VIN.
