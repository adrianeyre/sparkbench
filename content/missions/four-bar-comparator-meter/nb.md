## title

Firestavs komparatormåler

## summary

En firedobbel komparator tenner flere LED-er når en knott dreies opp. To brikker kan gjøre denne jobben.

## complete

Måleren din virker. Hver komparator stiller ett spørsmål: er knotten over trinnet mitt? Når den er det, trekker utgangen lavt og LED-en lyser. En LM339 eller en LM2901 ville gjort denne jobben.

## step:add-comparator

En knott og en stige av fem 10 kΩ-motstander er klare. Legg til en **firedobbel komparator**. En **LM339** er en god start. En **LM2901** går også. Pinne 3 går til den røde ledningen og pinne 12 til den svarte ledningen. De fire −-inngangene (pinne 4, 6, 8 og 10) går alle ved midtbenet på knotten. De fire +-inngangene går til de fire trinnene på stigen.

## step:add-leds

Legg til fire **LED-er**, én fra hver 1 kΩ-motstand til utgangen på sin komparator. Hvert lange ben vender mot motstanden sin. Trykk **Kjør**. Knotten står på 4,5 V, så de to første LED-ene lyser. Velg knotten og skyv **Knottposisjon** opp for å tenne flere.

## hint:needs-comparator

Dra en firedobbel komparator fra skuffen **Deler**. En LM339 er et godt valg.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:no-power

Pinne 3 må dele kolonne med den røde ledningen. Pinne 12 må dele kolonne med den svarte ledningen.

## hint:input-not-on-knob

Pinne 4, −-inngangen på den første komparatoren, må dele kolonne med midtbenet på knotten.

## hint:step-wrong

Pinne 5 skal sitte på det første trinnet på stigen, omtrent 1,8 V. Sjekk at brikken sitter i de riktige kolonnene.

## hint:needs-four-leds

Legg til fire LED-er, én for hver komparatorutgang.

## hint:first-not-low

Den første utgangen skal trekke lavt. Sjekk at det korte benet på LED-en sitter på utgangen, og at knotten står på 4,5 V.

## hint:second-not-low

Den andre utgangen skal trekke lavt. Sjekk at det korte benet på LED-en sitter på utgangen, og at knotten står på 4,5 V.

## hint:third-not-off

Den tredje utgangen skal være av, siden trinnet er på 5,4 V, over knotten. Sjekk at **Knottposisjon** står på midten.

## deeper:pull-low

En komparatorutgang kan bare trekke ned. LED-en henger fra den røde ledningen til utgangen, så LED-en lyser når utgangen trekker lavt. Det skjer når knotten (−) er over trinnet (+). Stigen gir trinn på 1,8, 3,6, 5,4 og 7,2 V. Ved 4,5 V er to trinn passert.
