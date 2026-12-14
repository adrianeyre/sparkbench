## title

Velg en detektormodul

## summary

En flamme-, linje-, IR-hinder- eller reedmodul trekker OUT-pinnen lav når den kjenner noe. Tenn en LED med den.

## complete

Detektoren din virker. Modulen holder OUT høy så lenge den ikke kjenner noe, så LED-en har ingen strøm. Når den kjenner noe, trekker den OUT lav. Da kan strømmen gå fra den røde ledningen gjennom motstanden og LED-en inn i modulen. En flammesensormodul, en linjefølgersensor, en IR-hindersensor og en reedrelémodul virker alle slik. Gass-, varme-, vann-, lys- og berøringsmodulene virker andre veien.

## step:add-module

Legg til en **detektormodul**. En **Flammesensormodul** er et godt valg. En **Linjefølgersensor**, en **IR-hindersensor** eller en **Reedrelémodul** virker på samme måte. VCC går ved den røde ledningen, GND ved den svarte ledningen og OUT ved det korte beinet på LED-en. Trykk på **Kjør**. Den kjenner ingenting, så LED-en forblir mørk.

## step:sense-something

Velg modulen og sett **Avstand til hinder** ned til 10 cm, som om en flamme var nær. Modulen trekker OUT lav, og LED-en lyser.

## tip:sense-something

Velg modulen, og endre så stimulusen mens kretsen kjører. For en flammesensor skyver du **Avstand til hinder** ned.

## hint:needs-module

Dra en **detektormodul** fra skuffen **Deler**.

## hint:short-circuit

Pluss- og minussiden er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:vcc-not-to-plus

VCC på modulen må dele kolonne med den røde ledningen.

## hint:gnd-not-to-minus

GND på modulen må dele kolonne med den svarte ledningen.

## hint:out-not-to-led

OUT på modulen må dele kolonne med det korte beinet på LED-en.

## hint:led-dark

LED-en lyser, men modulen kjenner ingenting. Sjekk at det korte beinet på LED-en sitter på OUT, ikke på den svarte ledningen.

## hint:led-lit-early

LED-en lyser, men modulen kjenner ingenting. Sjekk at det korte beinet på LED-en sitter på OUT, ikke på den svarte ledningen.

## hint:led-lit

LED-strømmen er ikke riktig ennå.

## hint:senses-nothing

LED-en er fortsatt mørk. Velg modulen og sett **Avstand til hinder** ned til 10 cm.

## deeper:open-collector-style

Hver modul har en liten motstand som holder OUT høy, og en bryter som kobler OUT til jord når den kjenner noe. LED-en sitter mellom den røde ledningen og OUT, så den lyser bare når bryteren trekker OUT ned. Gass-, varme-, vann-, lys- og berøringsmodulene gjør det motsatte. De holder OUT lav i hvile og skyver den høy når de kjenner noe. For dem sitter LED-en mellom OUT og den svarte ledningen.
