<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **laserdiod** gör en tunn röd stråle. Den här är 650 nm och 5 mW, i en liten metallkapsel med tre ben.

Mata COM från + via ett motstånd, och koppla LD till −. Under ungefär 20 mA glöder den bara. Över det laserar den, och du ser strålen. 30 mA är ungefär rätt, så använd 100 Ω från 5 V. Använd den aldrig utan motstånd: över 40 mA brinner den ut.

PD är en pytteliten ljussensor inuti kapseln. Dess ström följer lasern, så en drivare kan hålla effekten jämn.

Titta aldrig in i strålen.
