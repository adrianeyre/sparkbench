## title

Svep över en gestsensor

## summary

En APDS-9960 ser en hand svepa förbi. Ett kort gör varje svep till en tänd lysdiod.

## complete

Din gestsensor fungerar. APDS-9960 har fyra pyttesmå ljussensorer som ser en hand passera. Kortet frågar den över I2C vilket håll handen gick, skriver ut svaret och tänder den lysdioden. Den går på 3,3 V, så dess VCC kopplas till kortets 3V3-stift.

## step:add-sensor

Lägg till en **APDS-9960 gestsensor**. Dess VCC går till kortets **3V3**-stift, **inte** 5V-stiftet, som kan skada den. Dess GND går vid den svarta kabeln, dess SDA till **A4** och dess SCL till **A5**.

## step:swipe-left

Tryck på **Kör**. Markera sensorn och tryck på **Svep åt vänster**. Kortet skriver ut Left och den gula lysdioden tänds.

## tip:swipe-left

Tryck på **Kör**, markera sedan sensorn och tryck på **Svep åt vänster**.

## hint:needs-sensor

Dra en **APDS-9960 gestsensor** från lådan **Delar**.

## hint:short-circuit

Plussidan och minussidan är ihopkopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:vcc-not-to-3v3

Sensorns VCC måste dela kolumn med kortets **3V3**-stift.

## hint:gnd-not-to-minus

Sensorns GND måste dela kolumn med den svarta kabeln.

## hint:sda-not-on-a4

Sensorns SDA måste dela kolumn med kortets **A4**-stift.

## hint:scl-not-on-a5

Sensorns SCL måste dela kolumn med kortets **A5**-stift.

## hint:no-swipe

Kortet har inte sett något svep. Tryck på **Kör** och sedan på **Svep åt vänster**.

## hint:left-lit

Den gula lysdiodens ström är inte rätt än.

## hint:no-swipe-seen

Den gula lysdioden är mörk. Tryck på **Kör**, markera sensorn och tryck på **Svep åt vänster**.

## deeper:more-than-gestures

APDS-9960 gör fyra jobb. Den läser gester, hur nära en hand är, färgen framför den och rummets ljus. Varje är en separat stimulus på delen. Det här uppdraget använder bara gesterna.
