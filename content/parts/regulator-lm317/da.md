<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **LM317** er en regulator, du kan indstille. Den holder 1,25 V mellem sine ben OUT og ADJ. To modstande bestemmer den spænding, du får.

Sæt R1, ca. 240 Ω, fra OUT til ADJ. Sæt R2 fra ADJ til stel. Så er OUT 1,25 V gange (1 + R2 / R1). Med R2 på 720 Ω får du 5 V.

Indgangen skal være ca. 2 V højere end udgangen. Hvis den ikke er det, synker udgangen. Chippen begrænser også sin strøm til ca. 2 A. Hvis den bliver for varm, skruer den selv ned, indtil den er kølet af.

Dens ben er ADJ, OUT og IN, og det er ikke rækkefølgen på en 7805. Du bruger den til en laboratorieforsyning, du kan skrue op og ned for.
