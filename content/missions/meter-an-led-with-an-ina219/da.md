## title

Mål en LED med en INA219

## summary

En INA219 sidder i forsyningsvejen og melder spænding, strøm og effekt til et board. Mål en LED med den.

## complete

Din effektmåler virker. Hele LED'ens strøm løber gennem en lille shuntmodstand inde i INA219. Chippen måler den lille spænding over den og regner strømmen ud. Den fortæller boardet volt, milliampere og milliwatt over I2C.

## step:add-meter

Tilføj en **INA219 strøm- og spændingssensor**. Dens VCC går til boardets **5V**-ben og dens GND ved den sorte ledning. Dens SDA går til **A4** og dens SCL til **A5**. Dens VIN+ går ved den røde ledning og dens VIN− til modstanden, så LED'ens strøm løber gennem den.

## step:read-power

Tryk på **Kør**, og åbn **Serial-monitor**. Boardet skriver volt, milliampere og milliwatt. LED'en tager omkring 20 mA.

## tip:read-power

Tryk på **Kør**, og åbn **Serial-monitor**.

## hint:needs-meter

Træk en **INA219 strøm- og spændingssensor** fra skuffen **Dele**.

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

## hint:vinp-not-to-plus

Målerens VIN+ skal dele kolonne med den røde ledning.

## hint:vinm-not-to-load

Målerens VIN− skal dele kolonne med 330 Ω modstanden.

## hint:no-reading

Boardet har ikke skrevet nogen måling. Tryk på **Kør**, og tjek ledningerne fra måleren.

## hint:led-lit

LED-strømmen er ikke rigtig endnu.

## hint:led-not-fed

Der kommer ingen strøm frem til LED'en. Måleren skal sidde mellem den røde ledning og modstanden.

## deeper:shunt-resistor

INA219 har en shuntmodstand på 0,1 Ω. 20 mA gennem 0,1 Ω giver kun et fald på 2 mV. Chippens forstærker er følsom nok til at aflæse det, og den sender svaret som et tal over I2C. Fordi måleren sidder i forsyningsvejen, skal den føre al belastningens strøm.
