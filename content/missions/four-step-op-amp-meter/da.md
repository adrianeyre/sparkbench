## title

Firetrins operationsforstærkermåler

## summary

En firdobbelt operationsforstærker sammenligner en knap med fire trin på en modstandsstige og tænder flere LED'er, når knappen drejes op.

## complete

Din måler virker. Hver operationsforstærker stiller ét spørgsmål: er knappen over mit trin? Knappen står på 4,5 V, over de to første trin, så to LED'er lyser. Drej knappen op, og flere kommer til. En LM324 eller en TL074 kunne klare dette job.

## step:add-op-amp

En knap og en stige af fem 10 kΩ-modstande er klar. Tilføj en **firdobbelt operationsforstærker**. En **LM324** er en god start. En **TL074** duer også. Ben 4 går til den røde ledning og ben 11 til den sorte ledning. Dens fire +-indgange (ben 3, 5, 10 og 12) går alle ved knappens midterben. Dens fire −-indgange går til stigens fire trin.

## step:add-leds

Tilføj fire **LED'er**, én fra hver 1 kΩ-modstand til den sorte ledning. Hvert langt ben vender mod sin modstand. Tryk på **Kør**. Knappen står på 4,5 V, så de to første LED'er lyser. Vælg knappen og skub **Knapposition** op for at tænde flere.

## hint:needs-op-amp

Træk en firdobbelt operationsforstærker fra skuffen **Dele**. En LM324 er et godt valg.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:no-power

Ben 4 skal dele kolonne med den røde ledning. Ben 11 skal dele kolonne med den sorte ledning.

## hint:input-not-on-knob

Ben 3, +-indgangen på den første operationsforstærker, skal dele kolonne med knappens midterben.

## hint:step-wrong

Ben 2 skal sidde på stigens første trin, omkring 1,8 V. Tjek, at operationsforstærkeren sidder i de rigtige kolonner.

## hint:needs-four-leds

Tilføj fire LED'er, én til hver udgang på operationsforstærkeren.

## hint:first-step-low

Den første udgang skal være høj. Tjek, at knappen står på 4,5 V, over det første trin.

## hint:second-step-low

Den anden udgang skal være høj. Tjek, at knappen står på 4,5 V, over det andet trin.

## hint:third-step-high

Den tredje udgang skal være lav. Dens trin ligger på 5,4 V, over knappen. Tjek, at **Knapposition** står på midten.

## deeper:four-in-one

En firdobbelt operationsforstærker er fire operationsforstærkere i én chip, som deler de samme to forsyningsben. Her har ingen af dem tilbagekobling, så hver af dem er en komparator. Deres udgange går høje, når knappen er over deres trin. Stigen deler 9 V i trin på 1,8 V, så trinene ligger på 1,8, 3,6, 5,4 og 7,2 V.
