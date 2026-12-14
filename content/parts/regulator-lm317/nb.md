<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **LM317** er en regulator du kan stille inn. Den holder 1,25 V mellom bena OUT og ADJ. To motstander bestemmer spenningen du får.

Sett R1, omtrent 240 Ω, fra OUT til ADJ. Sett R2 fra ADJ til jord. Da er OUT 1,25 V ganger (1 + R2 / R1). Med R2 på 720 Ω får du 5 V.

Inngangen må være omtrent 2 V høyere enn utgangen. Hvis den ikke er det, synker utgangen. Brikken begrenser også strømmen sin til omtrent 2 A. Hvis den blir for varm, skrur den seg ned til den har kjølt seg.

Bena er ADJ, OUT og IN, og det er ikke samme rekkefølge som på en 7805. Du kommer til å bruke den til en laboratoriestrømforsyning du kan skru opp og ned.
