<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP3008** är en analog-till-digital-omvandlare (ADC) med åtta ingångar. Den mäter spänningen på vilken som helst av sina kanaler, CH0 till CH7, som ett tal från 0 till 1023, där 1023 är spänningen på dess VREF-stift. Den skickar talet till ett kort via SPI. Två kanaler kan också läsas som ett par, för att mäta skillnaden mellan dem.

Det är ett chip med 16 stift och ett hack i änden vid stift 1. De åtta kanalerna går längs ena sidan. Längs den andra sidan finns dess matning (VDD och VREF, sedan AGND och DGND) och dess fyra SPI-stift: CLK, DOUT, DIN och CS. En mätning startar när CS går LÅG och en startbit kommer på DIN. Svaret kommer tillbaka på DOUT, en bit per klockpuls.

Den ger ett kort utan analoga ingångar, som datorn i Pi-stil, åtta stycken. Använd den för vridrattar, joystickar och ljus- eller temperatursensorer. Driv den med 3,3 V för ett 3,3 V-kort, så att DOUT aldrig går över vad kortets stift tål.
