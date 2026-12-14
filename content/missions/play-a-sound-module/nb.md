## title

Spill av et lydmodul

## summary

En lydmodul spiller helt av seg selv når den har strøm. Et spilleverk, en sirene eller en bjelle trenger bare en forsyning og en bryter.

## complete

Modulen spiller mens bryteren er på. Disse modulene har melodien eller lyden innebygd. VCC gir dem strøm, GND fullfører sløyfen, og bryteren slår dem av og på. Bytt inn en sirene, et klokkespill eller en telefonringer, og kretsen er den samme.

## step:add-module

Sett inn en **lydmodul**. En **spilleverkmodul** er en god start. En **tonemodul**, en **sirenemodul**, en **elektrisk bjelle**, en **telefonringer** eller en **klokkespillmodul** duger også. GND-benet går ved den svarte ledningen. La VCC-benet stå i en kolonne for seg selv foreløpig.

## step:add-switch

Sett inn en **vippebryter** fra den røde ledningen til VCC-benet på modulen. Trykk på **Kjør**. Velg bryteren og slå den **på**. Modulen begynner å spille.

## hint:needs-module

Dra en **lydmodul**, for eksempel en spilleverkmodul, fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:module-ground

GND-benet på modulen må dele kolonne med den svarte ledningen.

## hint:needs-switch

Dra en **vippebryter** fra skuffen **Deler**.

## hint:switch-not-in-chain

Bryteren sitter mellom den røde ledningen og VCC-benet på modulen. Ett bryterben deler kolonne med hver av dem.

## hint:module-current

Modulen får ikke riktig strøm ennå.

## hint:module-silent

Det går ingen strøm. Velg bryteren og slå den **på**.

## deeper:inside-the-module

Hver modul er et lite kort med sin egen brikke. Den spiller den samme lyden så lenge den har strøm. Inni trekker en motstandslignende last en jevn strøm. Ved 5 V tar en modul med en last på 250 Ω omtrent

$$ I = 5 V / 250 Ω = 20 mA $$

Så en bryter og et lite batteri er alt den trenger.
