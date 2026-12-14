## title

Berøringsfelter på et tastatur

## summary

En MPR121 mærker en finger nær et af tolv felter uden bevægelige dele. Et board viser de felter, du rører ved.

## complete

Dit berøringstastatur virker. MPR121-chippen mærker den lille ændring i hvert felt, når en finger kommer tæt på. Boardet spørger den over I2C, hvilke felter der berøres, skriver hvert felts nummer ud og tænder LED'en, mens et felt berøres.

## step:add-led

**Berøringstastaturet (MPR121)** ligger allerede på Værkbænken, forbundet til boardet: VCC til **3V3**, SDA til **A4** og SCL til **A5**. Sæt en rød **LED** og en modstand på 220 Ω i for at vise en berøring. Modstanden går fra boardets **D13**-ben til LED'ens lange ben. Det korte ben går ved den sorte ledning.

## step:touch-a-pad

Tryk på **Kør**. Vælg tastaturet og tryk på **Berøringsfelt 5**. Boardet skriver, at feltet blev berørt, og LED'en lyser.

## tip:touch-a-pad

Tryk på **Kør**, vælg derefter tastaturet og tryk på **Berøringsfelt 5**.

## hint:needs-led

Træk en **LED** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:keypad-sda-not-on-a4

Tastaturets SDA-ledning skal nå boardets **A4**-ben. Den er allerede forbundet: lad være med at flytte den.

## hint:led-not-on-d13

Modstanden og LED'en skal danne en kæde fra boardets **D13**-ben til den sorte ledning. LED'ens lange ben vender mod modstanden.

## hint:no-touch

Boardet har ikke set en berøring. Tryk på **Kør**, og tryk derefter på **Berøringsfelt 5**.

## hint:led-lit

LED-strømmen er ikke rigtig endnu.

## hint:no-touch-seen

LED'en er mørk. Tryk på **Kør**, vælg tastaturet og tryk på **Berøringsfelt 5**.

## deeper:capacitive-touch

En finger tæt på et felt lægger en lillebitte smule kapacitans til det. MPR121 oplader og aflader hvert felt mange gange i sekundet og lægger mærke til ændringen. Der skal ikke trykkes noget ned, og feltet kan sidde bag et tyndt lag plastik.
