## title

Stryg på en bevægelsessensor

## summary

En APDS-9960 ser en hånd stryge forbi. Et board gør hvert strøg til en tændt LED.

## complete

Din bevægelsessensor virker. APDS-9960 har fire små lyssensorer, der ser en hånd passere. Boardet spørger den over I2C, hvilken vej hånden gik, skriver svaret og tænder den LED. Den kører på 3,3 V, så dens VCC går til boardets 3V3-ben.

## step:add-sensor

Tilføj en **APDS-9960 bevægelsessensor**. Dens VCC går til boardets **3V3**-ben, **ikke** 5V-benet, som kan skade den. Dens GND går ved den sorte ledning, dens SDA til **A4** og dens SCL til **A5**.

## step:swipe-left

Tryk på **Kør**. Vælg sensoren, og tryk på **Stryg til venstre**. Boardet skriver Left, og den gule LED lyser.

## tip:swipe-left

Tryk på **Kør**, vælg så sensoren, og tryk på **Stryg til venstre**.

## hint:needs-sensor

Træk en **APDS-9960 bevægelsessensor** fra skuffen **Dele**.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den ledning, der forbinder dem.

## hint:vcc-not-to-3v3

Sensorens VCC skal dele kolonne med boardets **3V3**-ben.

## hint:gnd-not-to-minus

Sensorens GND skal dele kolonne med den sorte ledning.

## hint:sda-not-on-a4

Sensorens SDA skal dele kolonne med boardets **A4**-ben.

## hint:scl-not-on-a5

Sensorens SCL skal dele kolonne med boardets **A5**-ben.

## hint:no-swipe

Boardet har ikke set et strøg. Tryk på **Kør**, og tryk så på **Stryg til venstre**.

## hint:left-lit

Strømmen i den gule LED er ikke rigtig endnu.

## hint:no-swipe-seen

Den gule LED er mørk. Tryk på **Kør**, vælg sensoren, og tryk på **Stryg til venstre**.

## deeper:more-than-gestures

APDS-9960 har fire jobs. Den aflæser bevægelser, hvor tæt en hånd er, farven foran den og rummets lys. Hver er en separat stimulus på delen. Denne mission bruger kun bevægelserne.
