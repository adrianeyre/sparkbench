## title

Firetrinns operasjonsforsterkermåler

## summary

En firedobbel operasjonsforsterker sammenligner en knott med fire trinn på en motstandsstige og tenner flere LED-er når knotten går opp.

## complete

Måleren din fungerer. Hver operasjonsforsterker stiller ett spørsmål: er knotten over trinnet mitt? Knotten står på 4,5 V, over de to første trinnene, så to LED-er lyser. Vri knotten opp, og flere kommer til. En LM324 eller en TL074 kunne gjort denne jobben.

## step:add-op-amp

En knott og en stige av fem 10 kΩ motstander er klare. Legg til en **firedobbel operasjonsforsterker**. En **LM324** er en god start. En **TL074** går også an. Pinne 4 går til den røde ledningen og pinne 11 til den svarte ledningen. De fire +-inngangene (pinne 3, 5, 10 og 12) går alle ved midtbenet på knotten. De fire −-inngangene går til de fire trinnene på stigen.

## step:add-leds

Legg til fire **LED-er**, én fra hver 1 kΩ motstand til den svarte ledningen. Hvert lange ben peker mot motstanden sin. Trykk på **Kjør**. Knotten står på 4,5 V, så de to første LED-ene lyser. Velg knotten og skyv **Knottposisjon** opp for å tenne flere.

## hint:needs-op-amp

Dra en firedobbel operasjonsforsterker fra skuffen **Deler**. En LM324 er et godt valg.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:no-power

Pinne 4 må dele kolonne med den røde ledningen. Pinne 11 må dele kolonne med den svarte ledningen.

## hint:input-not-on-knob

Pinne 3, +-inngangen på den første operasjonsforsterkeren, må dele kolonne med midtbenet på knotten.

## hint:step-wrong

Pinne 2 skal sitte på det første trinnet på stigen, omtrent 1,8 V. Sjekk at operasjonsforsterkeren sitter i de riktige kolonnene.

## hint:needs-four-leds

Legg til fire LED-er, én for hver utgang på operasjonsforsterkerne.

## hint:first-step-low

Den første utgangen skal være høy. Sjekk at knotten står på 4,5 V, over det første trinnet.

## hint:second-step-low

Den andre utgangen skal være høy. Sjekk at knotten står på 4,5 V, over det andre trinnet.

## hint:third-step-high

Den tredje utgangen skal være lav. Trinnet ligger på 5,4 V, over knotten. Sjekk at **Knottposisjon** står på midten.

## deeper:four-in-one

En firedobbel operasjonsforsterker er fire operasjonsforsterkere i én brikke, som deler de samme to forsyningsbenene. Her har ingen av dem tilbakekobling, så hver av dem er en komparator. Utgangene går høye når knotten er over trinnet deres. Stigen deler 9 V i trinn på 1,8 V, så trinnene ligger på 1,8, 3,6, 5,4 og 7,2 V.
