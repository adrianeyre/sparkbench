## title

En sollampe

## summary

Et solpanel laver sollys om til strøm. En inverter laver den om til netstrøm til en lampe.

## overview

Et **solpanel** består af mange **solceller**. Hver celle laver lys om til en lille jævnspænding, omkring en halv volt. Tres på række giver omkring 30 V.

En netlampe skal have vekselstrøm, ikke jævnstrøm. En **inverter** laver jævnstrøm om til netstrøm.

I fuld sol giver panelet masser af effekt, og lampen lyser. Men når solen går ned, giver panelet ingenting, og lampen slukker. Det er problemet med solenergi.

## components

- **Solpanel**: 100 W i fuld sol.
- **Inverter**: jævnstrøm ind, netstrøm ud. Den skal have mindst 21,6 V for at starte.
- **Lampe**: 25 W.

## circuit

Tryk på **Kør**. I fuld sol starter inverteren, og lampen lyser.

Vælg solpanelet og træk **Sollys** ned til 0, som om natten falder på. Panelets spænding falder, inverteren stopper, og lampen slukker.

## maths

Panelets effekt er dets spænding gange dets strøm:

$$ P = V × I = {{ V(panel) * I(panel) : W }} $$

Inverteren taber lidt effekt som varme, så panelet skal give mere, end lampen bruger.

## deeper:garden-lights

En sollampe til haven løser natteproblemet med et batteri. Om dagen oplader det lille panel batteriet. Når en lyssensor mærker, at det er mørkt, tænder et lille kredsløb en lysdiode, der lyser hele natten på batteriet. Lysdioder skal kun bruge nogle få hundrededele watt, så et bitte lille panel er nok.
