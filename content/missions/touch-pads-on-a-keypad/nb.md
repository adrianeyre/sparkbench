## title

Berøringsfelt på et tastatur

## summary

En MPR121 kjenner en finger nær ett av tolv felt uten bevegelige deler. Et kort lister opp feltene du rører.

## complete

Berøringstastaturet ditt virker. MPR121-brikken kjenner den lille endringen i hvert felt når en finger kommer nær. Kortet spør den over I2C hvilke felt som blir rørt, skriver ut nummeret på hvert felt og tenner LED-en mens et felt blir rørt.

## step:add-led

**Berøringstastaturet (MPR121)** ligger allerede på Benken, koblet til kortet: VCC til **3V3**, SDA til **A4** og SCL til **A5**. Sett inn en rød **LED** og en motstand på 220 Ω for å vise en berøring. Motstanden går fra **D13**-pinnen på kortet til det lange benet på LED-en. Det korte benet går ved den svarte ledningen.

## step:touch-a-pad

Trykk på **Kjør**. Velg tastaturet og trykk på **Berøringsfelt 5**. Kortet skriver ut at feltet ble rørt, og LED-en lyser.

## tip:touch-a-pad

Trykk på **Kjør**, velg så tastaturet og trykk på **Berøringsfelt 5**.

## hint:needs-led

Dra en **LED** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:keypad-sda-not-on-a4

SDA-ledningen på tastaturet må nå **A4**-pinnen på kortet. Den er allerede koblet: ikke flytt den.

## hint:led-not-on-d13

Motstanden og LED-en må danne en kjede fra **D13**-pinnen på kortet til den svarte ledningen. Det lange benet på LED-en vender mot motstanden.

## hint:no-touch

Kortet har ikke sett noen berøring. Trykk på **Kjør**, og trykk så på **Berøringsfelt 5**.

## hint:led-lit

LED-strømmen er ikke riktig ennå.

## hint:no-touch-seen

LED-en er mørk. Trykk på **Kjør**, velg tastaturet og trykk på **Berøringsfelt 5**.

## deeper:capacitive-touch

En finger nær et felt legger til en liten smule kapasitans. MPR121 lader og utlader hvert felt mange ganger i sekundet og merker endringen. Ingenting trenger å trykkes ned, og feltet kan sitte bak et tynt lag plast.
