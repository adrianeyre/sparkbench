<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **UV-sensor** måler ultraviolet lys, den del af sollyset, der giver solskoldning. Denne er et lille print med VEML6070-chippen, som tæller det UV-lys, der falder på dens lille vindue, og giver tallet som en værdi. Et højere tal betyder et højere UV-indeks.

Dens ben er VIN, GND, SCL, SDA og ACK. Den taler over I2C og bruger adresserne 0x38 og 0x39. Dette print har ingen pull-up-modstande, så SDA og SCL skal hver have en modstand til forsyningen (4,7 kΩ er almindeligt). Integrationstiden, som sættes med en kommando fra boardet, er, hvor længe chippen tæller for hver måling: En længere tid giver større, mere følsomme værdier, men de kommer langsommere. ACK er en alarmudgang, du kan lade være uden forbindelse.

Den bruges i vejrstationer og bærbare UV-målere til at advare om, hvornår det er tid til at finde skygge.
