<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP3008** er en analog-til-digital-omformer (ADC) med åtte innganger. Den måler spenningen på hvilken som helst av kanalene, CH0 til CH7, som et tall fra 0 til 1023, der 1023 er spenningen på VREF-pinnen. Den sender tallet til et kort over SPI. To kanaler kan også leses som et par, for å måle forskjellen mellom dem.

Den er en brikke med 16 pinner og et hakk i enden ved pinne 1. De åtte kanalene går langs den ene siden. Langs den andre siden er strømmen (VDD og VREF, så AGND og DGND) og de fire SPI-pinnene: CLK, DOUT, DIN og CS. En måling starter når CS går LOW og en startbit kommer på DIN. Svaret kommer tilbake på DOUT, én bit per klokkepuls.

Den gir et kort uten analoge innganger, som den Pi-lignende datamaskinen, åtte av dem. Bruk den til knotter, styrespaker og lys- eller temperatursensorer. Gi den 3,3 V til et 3,3 V-kort, så DOUT aldri går over det kortets pinner tåler.
