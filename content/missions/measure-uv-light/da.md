## title

Mål UV-lys

## summary

En VEML6070 måler ultraviolet lys, den slags der brænder huden. Et print læser den over I2C.

## complete

Din UV-måler virker. VEML6070 sender et tal til printet over I2C. Jo større UV-indeks, jo større tal. Modulet har ingen pull-up-modstande selv, så to 4,7 kΩ-modstande holder SDA og SCL høje.

## step:add-uv

Tilføj en **UV-sensor (VEML6070)**. Dens VIN går til printets **5V**-ben og dens GND ved den sorte ledning. Dens SDA går til **A4** og dens SCL til **A5**, ved de to 4,7 kΩ-modstande.

## step:read-uv

Tryk på **Kør** og åbn **Serial-monitor**. Printet skriver UV-lysniveauet ud. Markér så sensoren og hæv **UV-indeks** til 11. Niveauet stiger.

## tip:read-uv

Tryk på **Kør**, markér så sensoren og hæv **UV-indeks**.

## hint:needs-uv

Træk en **UV-sensor (VEML6070)** fra skuffen **Dele**.

## hint:short-circuit

Plussiden og minussiden er forbundet direkte. Fjern ledningen, der forbinder dem.

## hint:vin-not-to-5v

Sensorens VIN skal dele kolonne med printets **5V**-ben.

## hint:gnd-not-to-minus

Sensorens GND skal dele kolonne med den sorte ledning.

## hint:sda-not-on-a4

Sensorens SDA skal dele kolonne med printets **A4**-ben.

## hint:scl-not-on-a5

Sensorens SCL skal dele kolonne med printets **A5**-ben.

## hint:no-reading

Printet har ikke skrevet nogen UV-måling ud. Tryk på **Kør** og tjek ledningerne fra sensoren.

## hint:uv-not-raised

Niveauet er ikke steget. Markér sensoren og hæv **UV-indeks** til 11, mens kredsløbet kører.

## deeper:uv-index

UV-indekset går fra 0 til 11 eller mere. Op til 2 er lavt. Fra 3 til 5 er moderat: brug solcreme. Fra 8 til 10 er meget højt. Sensoren ser kun UV-lys, så en rude, der blokerer UV, skjuler solen for den.
