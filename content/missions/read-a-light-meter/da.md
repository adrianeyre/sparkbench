## title

Aflæs en lysmåler

## summary

En BH1750-lysmåler fortæller et board, hvor lyst der er, i lux, over to ledninger. Lav en natlampe med den.

## complete

Din lysmåler virker. BH1750 måler lyset og sender et tal til boardet over I2C via benene SDA og SCL. Boardet skriver lux ud. Når lyset falder under 50 lx, tænder boardets program LED'en, som en natlampe.

## step:add-meter

Sæt en **BH1750**-lysmåler i. Dens VCC-ben går til boardets **5V**-ben og dens GND-ben ved den sorte ledning. Dens SDA går til boardets **A4** og dens SCL til **A5**. Boardet kører allerede sit program.

## step:read-light

Tryk på **Kør**. Boardet skriver lysniveauet ud. Vælg derefter måleren og sænk **Lysniveau** til 20 lx. LED'en tænder.

## tip:read-light

Tryk på **Kør**, vælg derefter måleren og træk **Lysniveau** ned.

## hint:needs-meter

Træk en **BH1750** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:vcc-not-to-5v

Målerens VCC skal dele kolonne med boardets **5V**-ben.

## hint:gnd-not-to-minus

Målerens GND skal dele kolonne med den sorte ledning.

## hint:sda-not-on-a4

Målerens SDA skal dele kolonne med boardets **A4**-ben.

## hint:scl-not-on-a5

Målerens SCL skal dele kolonne med boardets **A5**-ben.

## hint:no-reading

Boardet har ikke skrevet nogen lysmåling ud. Tryk på **Kør** og tjek de fire ledninger fra måleren.

## hint:led-lit

LED-strømmen er ikke rigtig endnu.

## hint:light-still-bright

LED'en er mørk. Vælg måleren og sænk **Lysniveau** til under 50 lx, mens kredsløbet kører.

## deeper:lux-scale

Lux måler, hvor meget lys der rammer en overflade. Et mørkt rum er ca. 1 lx, en stue ca. 100 lx, et kontor ca. 500 lx og skarp sol over 50 000 lx. En LDR giver kun en skiftende modstand, men BH1750 giver et tal i rigtige enheder, indstillet inde i chippen.
