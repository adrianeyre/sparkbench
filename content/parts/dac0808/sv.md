<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DAC0808** är en 8-bitars digital-till-analog-omvandlare (DAC). Den läser ett tal från 0 till 255 på sina stift A1 till A8, där A1 är den mest signifikanta biten. Dess IOUT-stift drar sedan så många 256-delar av referensströmmen. Referensströmmen är det som flyter in i VREF(+) genom ett motstånd, till exempel 10 kΩ från 5 V för 0,5 mA.

Det är ett chip med 16 stift. VCC tar +5 V, och **VEE** behöver en negativ matning, till exempel −9 V. Det gör att IOUT kan fungera vid 0 V. IOUT ger en ström, inte en spänning, så den matar oftast −-ingången på en operationsförstärkare. Ett motstånd från förstärkarens utgång tillbaka till den ingången gör om strömmen till en spänning: 0,5 mA genom 5 kΩ blir 2,5 V.

Ett kort kan skriva ett tal till dess åtta stift och få ut en stadig spänning. Ändra talet snabbt så gör den ramper, trianglar och sinusvågor.
