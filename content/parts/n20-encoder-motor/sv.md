<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**N20-växelmotorn med pulsgivare** är en liten likströmsmotor med växellåda och en sensor som räknar hur långt den vrider sig. En magnet på motorn passerar två Hallsensorer och ger pulser på kanalerna A och B: 3 per motorvarv, 300 per varv på utgående axel.

Genom att räkna pulserna får du veta hur långt ett hjul har vridit sig, och genom att jämföra A med B får du veta åt vilket håll. Själva motorn behöver en drivare som TB6612FNG.

Den används för robothjul som behöver köra ett exakt avstånd.
