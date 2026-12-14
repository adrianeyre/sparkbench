## title

En sollampe

## summary

Et solcellepanel lager strøm av sollys. En inverter gjør den om til nettstrøm for en lampe.

## overview

Et **solcellepanel** består av mange **solceller**. Hver celle gjør lys om til en liten likespenning, omtrent en halv volt. Seksti på rad gir omtrent 30 V.

En lampe for strømnettet trenger vekselstrøm, ikke likestrøm. En **inverter** gjør likestrøm om til nettstrøm.

I full sol gir panelet mye effekt, og lampen lyser. Men når sola går ned, gir panelet ingenting, og lampen slukner. Det er problemet med solenergi.

## components

- **Solcellepanel**: 100 W i full sol.
- **Inverter**: likestrøm inn, nettstrøm ut. Den trenger minst 21,6 V for å starte.
- **Lampe**: 25 W.

## circuit

Trykk på **Kjør**. I full sol starter inverteren, og lampen lyser.

Velg solcellepanelet og dra **Sollys** ned til 0, som om natta kommer. Panelets spenning synker, inverteren stopper, og lampen slukner.

## maths

Panelets effekt er spenningen ganger strømmen:

$$ P = V × I = {{ V(panel) * I(panel) : W }} $$

Inverteren taper litt effekt som varme, så panelet må gi mer enn lampen bruker.

## deeper:garden-lights

En sollampe for hagen løser nattproblemet med et batteri. Om dagen lader det lille panelet batteriet. Når en lyssensor merker at det er mørkt, tenner en liten krets en lysdiode, som lyser hele natta på batteriet. Lysdioder trenger bare noen få hundredels watt, så et bitte lite panel er nok.
