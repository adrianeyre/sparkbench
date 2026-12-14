<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS1307** er et realtidsur: en chip, der tæller sekunder, minutter, timer, dage, måneder og år og fortæller et kort dato og tid over I2C på adresse 0x68. Et korts eget ur starter forfra fra ingenting hver gang, det tændes. Dette her bliver ved med at gå.

Det sidder på et lille blåt print med en holder til en CR2032-knapcelle. Mens kortets strøm er tændt, kører uret fra VCC. Når strømmen går, fortsætter det fra cellen, så tiden stadig er rigtig, når du tænder igen. Tag cellen ud (slå **Knapcelle isat** fra), og tiden går tabt ved hvert strømsvigt: Uret starter forfra, standset, den 1. januar 2000, indtil et Program stiller det.

I simulatoren starter uret på den rigtige dato og tid, når kørslen begynder, og tæller i kørslens hastighed. Dets SQW-pin kan give en firkantbølge, 1 Hz til et blinkende kolon på en urskive. Det skal bruge omkring 5 V: Under 1,25 gange dets 3 V-celle (omkring 3,75 V) skifter det til cellen og holder op med at svare, så en 3,3 V-forsyning er ikke nok.

Det passer til ure, timere og dataloggere, der skal huske tiden, når de er koblet fra.
