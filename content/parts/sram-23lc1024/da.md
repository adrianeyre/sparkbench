<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**23LC1024** er en hukommelseschip: 1 Mbit statisk RAM, hvilket er 131072 byte. Et board gemmer byte i den og læser dem igen over SPI. Som al RAM glemmer den alt, når strømmen slukkes.

Det er en chip med 8 ben, der kører på 2,5 V til 5,5 V. CS, SCK, SI og SO er dens SPI-ben. **HOLD** skal bindes HIGH, ellers holder chippen pause og ignorerer clocken. For at skrive trækker du CS LOW og sender 0x02, en adresse på tre byte og så dataene. For at læse sender du 0x03 og adressen og bliver så ved med at clocke for at få bytene tilbage. I sin almindelige sekventielle tilstand tæller adressen selv op, så en lang blok byte kan gå i én besked.

Den giver et lille board langt mere hukommelse, end det har indeni, til lydsamples, skærmbuffere eller en log over målinger.
