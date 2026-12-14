## title

Vælg en sekskanal-buffer

## summary

En sekskanal-buffer gør en lyssensors spænding til et rent højt eller lavt niveau.

## complete

Bufferen gjorde en blød spænding fra lyssensoren til et fast højt eller lavt niveau. I dagslys lyser LED'en. CD4050 og 74HC4050 kopierer begge indgangen til udgangen, seks gange.

## step:add-chip

En lyssensor (**LDR**) og en 10 kΩ-modstand skaber en spænding, der ændrer sig med lyset. Tilføj en **sekskanal-buffer**-chip på tværs af mellemrummet i midten, ved sensoren. Begge duer: en CD4050 eller en 74HC4050.

## step:add-led

Tilføj en 330 Ω-**modstand** og en gul **LED** fra chippens udgang til −siden. Tryk på **Kør**. Det er lyst, så LED'en lyser.

## hint:needs-gate

Træk sekskanal-buffer-chippen fra skuffen **Dele** til mellemrummet i midten.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:led-off-when-it-should-be-on

LED'en er slukket. Tjek, at chippen har strøm, og at LED'en vender rigtigt.

## deeper:buffer

En buffer vender ikke sin indgang om, som en NOT-port gør. Den kopierer den, men med en stærk, ren udgang. Vælg LDR'en og sænk dens **Lysniveau**: når spændingen falder under bufferens skifteniveau, slukker LED'en med et klik.
