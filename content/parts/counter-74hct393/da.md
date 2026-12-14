<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Binærtælleren 74HCT393** indeholder to separate 4-bit tællere. Hver tæller pulser på sin klokindgang binært, fra 0 op til 15, og starter så forfra ved 0.

Den er en chip med 14 ben og et hak ved ben 1. Hver tæller har en klokindgang, et nulstillingsben, der sætter den tilbage til 0, når det tages højt, og fire udgange. Tællingen går op, når klokken falder fra høj til lav. HCT-chips kører på 5 V og accepterer TTL-signalniveauer.

Hver udgang kører med halv hastighed af den før, så den er praktisk til at dele en klokke ned.
