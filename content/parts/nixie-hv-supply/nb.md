<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **høyspenningsforsyning for nixie-rør** er en liten boost-omformer. Den tar 9 til 16 V fra en vanlig strømforsyning og gjør det om til omtrent **170 V** likestrøm, som nixie-rør trenger for å lyse. En liten trimmer stiller utgangen mellom 140 og 200 V.

Koble VIN og GND til 12 V-forsyningen din, og HV til anodemotstanden på røret. Inngangen trekker mer strøm enn utgangen gir, fordi omformeren øker spenningen: effekten inn er effekten ut, pluss litt som går tapt som varme.

Den kan bare gi noen få milliampere, men det er mer enn nok til en rad med rør.

**Sikkerhet:** 170 V kan gi et vondt og farlig støt, og kondensatoren holder seg ladet en stund etter at du slår av. I virkeligheten må du aldri røre HV-pinnen mens den har strøm.

Den brukes til å gi strøm til nixie-rør.
