## title

Blink med en LED på en Pico W

## summary

Et kort i Pico W-stil har Wi-Fi, og dens egen lille LED hænger på Wi-Fi-chippen. Slut en ekstra LED til pin GP15 og se de to skiftes.

## complete

De to LED'er skiftes. Programmet på Pico W sætter sin egen LED og pin GP15 modsat hvert halve sekund. Den indbyggede LED har intet pinnummer: den sidder på Wi-Fi-chippen, så MicroPython kalder den Pin("LED"). Din LED skal have en modstand, for en pin kan ikke selv begrænse sin strøm.

## step:add-led

**Boardet i Pico W-stil** ligger på **Værkbænk** med sit Program indlæst. Vælg det og læs Programmet. Tilføj en **modstand** fra pin **GP15** til en **LED**'s lange ben (anoden). Sæt LED'ens korte ben i kolonnen med boardets **GND**-pin. Tryk på **Hint** for at se, hvor de skal sidde.

## step:run

Tryk på **Kør**. Se din LED og den lille på boardet. De skiftes.

## tip:run

Tryk på **Kør** og se de to LED'er skiftes.

## hint:needs-led

Træk en **LED** fra skuffen **Dele**.

## hint:needs-resistor

Træk en **modstand** fra skuffen **Dele**.

## hint:led-not-wired

Modstanden og LED'en skal danne én vej fra boardets **GP15**-pin til dets **GND**-pin. LED'ens lange ben (anoden) skal vende mod modstanden.

## hint:led-dark

Tryk på **Kør** og vent et sekund. LED'en lyser, mens boardet holder GP15 høj.

## deeper:why-resistor

En pin på boardet giver 3,3 V. En rød LED taber cirka 2 V, så modstanden tager resten:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

Det er lyst nok og sikkert. En pin kan ikke give meget mere end 12 mA, så modstanden holder også boardet glad.
