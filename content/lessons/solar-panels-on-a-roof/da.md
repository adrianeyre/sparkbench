## title

Solpaneler på et tag

## summary

Et panel på taget driver en inverter, der tænder lamperne i et hus. Panelet skal give mere effekt, end de bruger.

## overview

Solpaneler på et tag vender mod solen. Hvert af dem giver op til omkring 300 W i fuld sol. En **inverter** laver deres jævnstrøm om til netstrøm til huset.

Inverteren er ikke perfekt. Den taber lidt effekt som varme og bruger lidt til selv at køre. Så panelerne skal give mere, end lamperne og resten bruger.

Når solen går bag en sky, giver panelerne mindre. Rigtige huse er også sluttet til elnettet, som fylder forskellen op.

## components

- **Solpanel**: 300 W i fuld sol.
- **Inverter**: omkring 90 % virkningsgrad, og den bruger selv 10 W.
- **To lamper**: en lampe på 100 W i køkkenet og en på 60 W i gangen.

## circuit

Tryk på **Kør**. Begge lamper lyser. Vælg solpanelet for at se dets spænding og strøm.

Træk **Sollys** langsomt ned. Først bliver lamperne ved med at lyse. Når panelet ikke længere kan give nok effekt, falder dets spænding, og inverteren slukker.

## maths

Lamperne bruger {{ kitchen.wattage + hall.wattage : W }}. Inverteren lægger 10 W til og har 90 % virkningsgrad, så panelet skal give:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

Simulatoren måler {{ P(panel) }} ud af panelet.

## deeper:mppt

Et panel giver sin største effekt ved én bestemt spænding, her omkring 31 V: dets punkt for maksimal effekt. Rigtige invertere flytter hele tiden deres indgangsspænding for at finde det punkt, når lyset ændrer sig. Det kaldes MPPT, maximum power point tracking. Tagpaneler kobles ofte i strenge på ti eller flere, så inverteren ser nogle hundrede volt.
