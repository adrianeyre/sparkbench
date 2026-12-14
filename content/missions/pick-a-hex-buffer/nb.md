## title

Velg en sekskanals buffer

## summary

En sekskanals buffer gjør spenningen fra en lyssensor om til et rent høyt eller lavt nivå.

## complete

Bufferen gjorde en myk spenning fra lyssensoren om til et fast høyt eller lavt nivå. I dagslys lyser LED-en. CD4050 og 74HC4050 kopierer begge inngangen til utgangen, seks ganger.

## step:add-chip

En lyssensor (**LDR**) og en 10 kΩ-motstand lager en spenning som endrer seg med lyset. Legg til en **sekskanals buffer**-brikke på tvers av gapet i midten, ved sensoren. Begge duger: en CD4050 eller en 74HC4050.

## step:add-led

Legg til en 330 Ω-**motstand** og en gul **LED** fra utgangen på brikken til −siden. Trykk på **Kjør**. Det er lyst, så LED-en lyser.

## hint:needs-gate

Dra sekskanals buffer-brikken fra skuffen **Deler** til gapet i midten.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:led-off-when-it-should-be-on

LED-en er av. Sjekk at brikken har strøm og at LED-en vender riktig vei.

## deeper:buffer

En buffer snur ikke inngangen, slik en NOT-port gjør. Den kopierer den, men med en sterk, ren utgang. Velg LDR-en og senk **Lysnivå**: når spenningen faller under bufferens koblingsnivå, slukker LED-en med et klikk.
