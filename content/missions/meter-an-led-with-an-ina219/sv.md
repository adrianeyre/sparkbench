## title

Mät en LED med en INA219

## summary

En INA219 sitter i matningsvägen och rapporterar spänning, ström och effekt till ett kort. Mät en LED med den.

## complete

Din effektmätare fungerar. All LED:ens ström flyter genom ett litet shuntmotstånd inuti INA219. Kretsen mäter den lilla spänningen över det och räknar ut strömmen. Den berättar för kortet volt, milliampere och milliwatt över I2C.

## step:add-meter

Lägg till en **INA219 ström- och spänningssensor**. Dess VCC går till kortets **5V**-ben och dess GND vid den svarta kabeln. Dess SDA går till **A4** och dess SCL till **A5**. Dess VIN+ går vid den röda kabeln och dess VIN− till motståndet, så att LED:ens ström flyter genom den.

## step:read-power

Tryck på **Kör** och öppna **Seriemonitor**. Kortet skriver ut volt, milliampere och milliwatt. LED:en tar ungefär 20 mA.

## tip:read-power

Tryck på **Kör** och öppna **Seriemonitor**.

## hint:needs-meter

Dra en **INA219 ström- och spänningssensor** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:vcc-not-to-5v

Mätarens VCC måste dela kolumn med kortets **5V**-ben.

## hint:gnd-not-to-minus

Mätarens GND måste dela kolumn med den svarta kabeln.

## hint:sda-not-on-a4

Mätarens SDA måste dela kolumn med kortets **A4**-ben.

## hint:scl-not-on-a5

Mätarens SCL måste dela kolumn med kortets **A5**-ben.

## hint:vinp-not-to-plus

Mätarens VIN+ måste dela kolumn med den röda kabeln.

## hint:vinm-not-to-load

Mätarens VIN− måste dela kolumn med 330 Ω-motståndet.

## hint:no-reading

Kortet har inte skrivit ut någon avläsning. Tryck på **Kör** och kontrollera kablarna från mätaren.

## hint:led-lit

LED-strömmen är inte rätt än.

## hint:led-not-fed

Ingen ström når LED:en. Mätaren måste sitta mellan den röda kabeln och motståndet.

## deeper:shunt-resistor

INA219 har ett shuntmotstånd på 0,1 Ω. 20 mA genom 0,1 Ω ger bara ett fall på 2 mV. Kretsens förstärkare är känslig nog att läsa det, och den skickar svaret som ett tal över I2C. Eftersom mätaren sitter i matningsvägen måste den bära all lastens ström.
