<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP3008** er en analog-til-digital-konverter (ADC) med otte indgange. Den måler spændingen på enhver af sine kanaler, CH0 til CH7, som et tal fra 0 til 1023, hvor 1023 er spændingen på dens VREF-ben. Den sender tallet til et board over SPI. To kanaler kan også læses som et par for at måle forskellen mellem dem.

Det er en chip med 16 ben og et hak i enden ved ben 1. De otte kanaler sidder langs den ene side. Langs den anden side sidder dens strøm (VDD og VREF, så AGND og DGND) og dens fire SPI-ben: CLK, DOUT, DIN og CS. En måling starter, når CS går LOW, og en startbit ankommer på DIN. Svaret kommer tilbage på DOUT, én bit pr. clock.

Den giver et board uden analoge indgange, som den Pi-lignende computer, otte af dem. Brug den til drejeknapper, joysticks og lys- eller temperatursensorer. Giv den 3,3 V til et 3,3 V-board, så DOUT aldrig går over det, boardets ben kan tåle.
