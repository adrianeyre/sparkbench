## title

Beskyt et varmelegeme med en MCB

## summary

Sæt en MCB i den spændingsførende ledning til et varmelegeme, med en mærkestrøm der passer til det.

## complete

MCB’en bærer hele varmelegemets 8,7 A. Dens mærkestrøm er højere, så den bliver tændt. Hvis strømmen nogensinde kom langt over mærkestrømmen, ville den slå fra. Arbejd aldrig på rigtig lysnetsspænding: det her er en simulation.

## step:wire-the-mcb

Tilføj en **MCB**. Forbind forsyningens L til dens **in**-terminal, og dens **out**-terminal til varmelegemets L.

## step:pick-a-rating

Vælg MCB’en og tjek, at dens mærkestrøm er mindst 10 A. Varmelegemet trækker omkring 8,7 A. Tryk på **Kør**.

## tip:wire-the-mcb

MCB’en sidder i den spændingsførende ledning, før varmelegemet.

## tip:pick-a-rating

Ret MCB’ens indstilling af mærkestrøm, hvis det er nødvendigt, og tryk så på Kør.

## hint:mcb-in

Forbind forsyningens L til MCB’ens in-terminal.

## hint:mcb-out

Forbind MCB’ens out-terminal til varmelegemets L.

## hint:rating-low

Mærkestrømmen er for lille til varmelegemet. Sæt MCB’en til 10 A eller mere.

## hint:heater-cold

Varmelegemet trækker ikke sin strøm. Kører kredsløbet?

## deeper:mcb-curve

En MCB slår ikke fra i det øjeblik, den passerer sin mærkestrøm. Lidt over tager det mange sekunder at blive varm og slå fra. En stor kortslutning får den til at slå fra med det samme. Det lader et varmelegeme tænde uden besvær, men forhindrer stadig, at en ledning bliver varm.
