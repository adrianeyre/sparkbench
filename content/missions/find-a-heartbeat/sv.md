## title

Hitta en hjärtslag

## summary

En MAX30102 lyser in i en fingertopp och ser ljuset dämpas vid varje hjärtslag. Ett kort räknar slagen.

## complete

Din pulsmätare fungerar. Blod tar upp mer ljus varje gång hjärtat pressar det genom ditt finger. MAX30102 skickar ljusavläsningarna till kortet över I2C. Kortet hittar dalarna, mäter tiden mellan dem och skriver ut slag per minut.

## step:add-sensor

Lägg till en **MAX30102 pulssensor**. Dess VIN går till kortets **5V**-stift och dess GND vid den svarta kabeln. Dess SDA går till **A4** och dess SCL till **A5**.

## step:put-a-finger-on

Tryck på **Kör** och öppna **Seriemonitor**. Välj sensorn och slå på **Finger på sensorn**. Efter några slag skriver kortet ut slag per minut.

## tip:put-a-finger-on

Tryck på **Kör**, välj sedan sensorn och slå på **Finger på sensorn**.

## hint:needs-sensor

Dra en **MAX30102 pulssensor** från lådan **Delar**.

## hint:short-circuit

Plus- och minussidan är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:vin-not-to-5v

Sensorns VIN måste dela kolumn med kortets **5V**-stift.

## hint:gnd-not-to-minus

Sensorns GND måste dela kolumn med den svarta kabeln.

## hint:sda-not-on-a4

Sensorns SDA måste dela kolumn med kortets **A4**-stift.

## hint:scl-not-on-a5

Sensorns SCL måste dela kolumn med kortets **A5**-stift.

## hint:no-beats

Kortet har inte hittat något slag än. Tryck på **Kör**, slå på **Finger på sensorn** och vänta några sekunder.

## deeper:red-and-infrared

MAX30102 har en röd lysdiod och en infraröd lysdiod. Blod som bär syre tar upp dem olika. Jämför man de två avläsningarna kan man se hur mycket syre blodet bär. Det här uppdraget räknar bara slag från det infraröda ljuset.
