## title

Läs av en ljusmätare

## summary

En BH1750 ljusmätare talar om för ett kort hur ljust det är, i lux, över två kablar. Gör en nattlampa med den.

## complete

Din ljusmätare fungerar. BH1750 mäter ljuset och skickar ett tal till kortet över I2C, med stiften SDA och SCL. Kortet skriver ut lux. När ljuset sjunker under 50 lx tänder kortets program lysdioden, som en nattlampa.

## step:add-meter

Lägg till en **BH1750** ljusmätare. Dess VCC-stift går till kortets **5V**-stift och dess GND-stift vid den svarta kabeln. Dess SDA går till kortets **A4** och dess SCL till **A5**. Kortet kör redan sitt program.

## step:read-light

Tryck på **Kör**. Kortet skriver ut ljusnivån. Markera sedan mätaren och sänk **Ljusnivå** till 20 lx. Lysdioden tänds.

## tip:read-light

Tryck på **Kör**, markera sedan mätaren och skjut **Ljusnivå** nedåt.

## hint:needs-meter

Dra en **BH1750** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:vcc-not-to-5v

Mätarens VCC måste dela kolumn med kortets **5V**-stift.

## hint:gnd-not-to-minus

Mätarens GND måste dela kolumn med den svarta kabeln.

## hint:sda-not-on-a4

Mätarens SDA måste dela kolumn med kortets **A4**-stift.

## hint:scl-not-on-a5

Mätarens SCL måste dela kolumn med kortets **A5**-stift.

## hint:no-reading

Kortet har inte skrivit ut någon ljusavläsning. Tryck på **Kör** och kontrollera de fyra kablarna från mätaren.

## hint:led-lit

Lysdiodens ström är inte rätt än.

## hint:light-still-bright

Lysdioden är mörk. Markera mätaren och sänk **Ljusnivå** under 50 lx medan Kretsen kör.

## deeper:lux-scale

Lux mäter hur mycket ljus som faller på en yta. Ett mörkt rum är ungefär 1 lx, ett vardagsrum ungefär 100 lx, ett kontor ungefär 500 lx och starkt solljus över 50 000 lx. En LDR ger bara ett motstånd som ändras, men BH1750 ger ett tal i riktiga enheter, uträknat inne i chippet.
