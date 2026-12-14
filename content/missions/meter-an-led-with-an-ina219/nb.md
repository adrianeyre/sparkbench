## title

Mål en LED med en INA219

## summary

En INA219 sitter i forsyningsveien og melder spenning, strøm og effekt til et kort. Mål en LED med den.

## complete

Effektmåleren din fungerer. All strømmen til LED-en går gjennom en liten shuntmotstand inni INA219. Brikken måler den lille spenningen over den og regner ut strømmen. Den forteller kortet volt, milliampere og milliwatt over I2C.

## step:add-meter

Legg til en **INA219 strøm- og spenningssensor**. VCC går til **5V**-pinnen på kortet og GND ved den svarte ledningen. SDA går til **A4** og SCL til **A5**. VIN+ går ved den røde ledningen og VIN− til motstanden, slik at strømmen til LED-en går gjennom den.

## step:read-power

Trykk på **Kjør** og åpne **Seriemonitor**. Kortet skriver ut volt, milliampere og milliwatt. LED-en tar omtrent 20 mA.

## tip:read-power

Trykk på **Kjør** og åpne **Seriemonitor**.

## hint:needs-meter

Dra en **INA219 strøm- og spenningssensor** fra skuffen **Deler**.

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

## hint:vinp-not-to-plus

VIN+ på måleren må dele kolonne med den røde ledningen.

## hint:vinm-not-to-load

VIN− på måleren må dele kolonne med 330 Ω motstanden.

## hint:no-reading

Kortet har ikke skrevet ut noen måling. Trykk på **Kjør** og sjekk ledningene fra måleren.

## hint:led-lit

LED-strømmen er ikke riktig ennå.

## hint:led-not-fed

Ingen strøm kommer fram til LED-en. Måleren må sitte mellom den røde ledningen og motstanden.

## deeper:shunt-resistor

INA219 har en shuntmotstand på 0,1 Ω. 20 mA gjennom 0,1 Ω gir bare et spenningsfall på 2 mV. Forsterkeren i brikken er følsom nok til å lese det, og den sender svaret som et tall over I2C. Fordi måleren sitter i forsyningsveien, må den bære all strømmen til lasten.
