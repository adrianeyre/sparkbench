<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DAC0808** er en 8-bit digital-til-analog-konverter (DAC). Den læser et tal fra 0 til 255 på sine ben A1 til A8, hvor A1 er den mest betydende bit. Dens IOUT-ben trækker så det antal 256-dele af referencestrømmen. Referencestrømmen er den strøm, der løber ind i VREF(+) gennem en modstand, f.eks. 10 kΩ fra 5 V for 0,5 mA.

Det er en chip med 16 ben. VCC tager +5 V, og **VEE** skal have en negativ forsyning, f.eks. −9 V. Det lader IOUT arbejde ved 0 V. IOUT giver en strøm, ikke en spænding, så den føder som regel −-indgangen på en operationsforstærker. En modstand fra operationsforstærkerens udgang tilbage til den indgang gør strømmen til en spænding: 0,5 mA gennem 5 kΩ er 2,5 V.

Et board kan skrive et tal til dens otte ben og få en jævn spænding ud. Skift tallet hurtigt, så laver den ramper, trekanter og sinusbølger.
