## title

Les av en lysmåler

## summary

En BH1750 lysmåler forteller et kort hvor lyst det er, i lux, over to ledninger. Lag en nattlampe med den.

## complete

Lysmåleren din virker. BH1750 måler lyset og sender et tall til kortet over I2C, med pinnene SDA og SCL. Kortet skriver ut lux. Når lyset faller under 50 lx, tenner programmet til kortet LED-en, som en nattlampe.

## step:add-meter

Sett inn en **BH1750** lysmåler. VCC-pinnen går til **5V**-pinnen på kortet og GND-pinnen ved den svarte ledningen. SDA går til **A4** på kortet og SCL til **A5**. Kortet kjører allerede programmet sitt.

## step:read-light

Trykk på **Kjør**. Kortet skriver ut lysnivået. Velg så måleren og senk **Lysnivå** til 20 lx. LED-en slår seg på.

## tip:read-light

Trykk på **Kjør**, velg så måleren og skyv **Lysnivå** ned.

## hint:needs-meter

Dra en **BH1750** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:vcc-not-to-5v

VCC på måleren må dele kolonne med **5V**-pinnen på kortet.

## hint:gnd-not-to-minus

GND på måleren må dele kolonne med den svarte ledningen.

## hint:sda-not-on-a4

SDA på måleren må dele kolonne med **A4**-pinnen på kortet.

## hint:scl-not-on-a5

SCL på måleren må dele kolonne med **A5**-pinnen på kortet.

## hint:no-reading

Kortet har ikke skrevet ut noen lysmåling. Trykk på **Kjør** og sjekk de fire ledningene fra måleren.

## hint:led-lit

LED-strømmen er ikke riktig ennå.

## hint:light-still-bright

LED-en er mørk. Velg måleren og senk **Lysnivå** under 50 lx mens kretsen kjører.

## deeper:lux-scale

Lux måler hvor mye lys som treffer en flate. Et mørkt rom er omtrent 1 lx, en stue omtrent 100 lx, et kontor omtrent 500 lx og sterk sol over 50 000 lx. En LDR gir bare en motstand som endrer seg, men BH1750 gir et tall i ekte enheter, regnet ut inne i brikken.
