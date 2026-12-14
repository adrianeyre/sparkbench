## title

Solcellepaneler på et tak

## summary

Et panel på taket driver en inverter, som tenner lampene i et hus. Panelet må gi mer effekt enn de bruker.

## overview

Solcellepaneler på et tak vender mot sola. Hvert av dem gir opptil omtrent 300 W i full sol. En **inverter** gjør likestrømmen deres om til nettstrøm for huset.

Inverteren er ikke perfekt. Den taper litt effekt som varme og bruker litt for å gå selv. Så panelene må gi mer enn lampene og resten bruker.

Når sola går bak en sky, gir panelene mindre. Ekte hus er også koblet til strømnettet, som fyller opp forskjellen.

## components

- **Solcellepanel**: 300 W i full sol.
- **Inverter**: omtrent 90 % virkningsgrad, og den bruker 10 W selv.
- **To lamper**: en lampe på 100 W på kjøkkenet og en på 60 W i gangen.

## circuit

Trykk på **Kjør**. Begge lampene lyser. Velg solcellepanelet for å se spenningen og strømmen.

Dra **Sollys** sakte ned. Først fortsetter lampene å lyse. Når panelet ikke lenger kan gi nok effekt, synker spenningen, og inverteren slår seg av.

## maths

Lampene bruker {{ kitchen.wattage + hall.wattage : W }}. Inverteren legger til 10 W og har 90 % virkningsgrad, så panelet må gi:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

Simulatoren måler {{ P(panel) }} ut av panelet.

## deeper:mppt

Et panel gir størst effekt ved én bestemt spenning, her omtrent 31 V: punktet for maksimal effekt. Ekte invertere flytter hele tiden inngangsspenningen sin for å finne det punktet når lyset endrer seg. Det kalles MPPT, maximum power point tracking. Takpaneler kobles ofte i strenger på ti eller flere, så inverteren ser noen hundre volt.
