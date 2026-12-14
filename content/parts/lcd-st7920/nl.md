<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **grafisch lcd** toont 128 bij 64 donkere pixels op een helder verlicht paneel. Zijn ST7920-controller kan praten via acht parallelle datadraden, of serieel via maar drie.

Voor seriële modus verbind je **PSB** met 0 V. Dan wordt **RS** de chipselectie (hoog om te luisteren), draagt **R/W** de data en is **E** de klok. Laat je PSB open, dan houdt de pull-up van het printje het scherm in parallelle modus en negeert het de seriële draden.

Voed het met 5 V op VDD en VSS, en laat de achtergrondverlichting branden via BLA (+) en BLK (−). De U8g2-bibliotheek tekent in een plaatje in het geheugen en stuurt het dan in één keer.

Het wordt gebruikt voor menu's, grafieken en grote, goed leesbare tekst.
