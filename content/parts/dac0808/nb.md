<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DAC0808** er en 8-bits digital-til-analog-omformer (DAC). Den leser et tall fra 0 til 255 på pinnene A1 til A8, der A1 er den mest signifikante biten. IOUT-pinnen trekker så like mange 256-deler av referansestrømmen. Referansestrømmen er det som flyter inn i VREF(+) gjennom en motstand, for eksempel 10 kΩ fra 5 V for 0,5 mA.

Det er en brikke med 16 pinner. VCC tar +5 V, og **VEE** trenger en negativ forsyning, for eksempel −9 V. Det lar IOUT jobbe ved 0 V. IOUT gir en strøm, ikke en spenning, så den går vanligvis til −-inngangen på en operasjonsforsterker. En motstand fra operasjonsforsterkerens utgang tilbake til den inngangen gjør strømmen om til en spenning: 0,5 mA gjennom 5 kΩ er 2,5 V.

Et kort kan skrive et tall til de åtte pinnene og få ut en jevn spenning. Endrer du tallet raskt, lager den ramper, trekanter og sinusbølger.
