## title

Velg en diode

## summary

Mange dioder slipper strøm gjennom én vei. Sett en foran en LED og se hva det koster.

## complete

Dioden lot LED-en lyse, og brukte litt av batteriets spenning. Silisiumdioder som 1N4004, 1N4007 og 1N914 bruker rundt 0,7 V. Schottky-dioder og germaniumdioden bruker mindre. Hvis batteriet satt feil vei, ville hvilken som helst av dem blokkert det.

## step:add-diode

En 470 Ω-motstand og en LED sitter på brettet. Legg til en **diode** fra den røde ledningen til motstanden, med stripen mot motstanden. En **1N4007** er en fin start. En **1N4004**, **1N914**, **UF4007**, **Schottky-diode** eller **germaniumdiode** går også.

## step:light-led

Legg til **LED-en** etter motstanden, med det lange benet ved motstanden og det korte benet til −. Trykk på **Kjør**. LED-en lyser, og dioden bruker litt av spenningen.

## hint:needs-diode

Dra en diode fra skuffen **Deler** over på brettet. Hvilken som helst type duger.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:diode-not-in-place

Dioden må peke fra + mot motstanden: stripen (katoden) ved motstanden.

## hint:needs-led

Dra en LED fra skuffen **Deler** over på brettet.

## hint:led-not-in-place

Dioden, motstanden og LED-en må danne én sløyfe: +, diode, motstand, LED, −.

## hint:led-current

LED-strømmen er ikke riktig ennå.

## hint:led-dark

LED-en er mørk. Sjekk at dioden og LED-en vender riktig vei.

## hint:diode-drop

Spenningen over dioden er ikke slik vi forventer.

## hint:diode-backwards

Dioden leder ikke. Stripen (katoden) må vende mot motstanden, bort fra batteriet.

## hint:diode-too-much

Dioden bruker altfor mye spenning. Vender den riktig vei?

## deeper:diode-families

En likeretterdiode av silisium (1N4004, 1N4007) tar rundt 0,7 V og er laget for effekt. En liten signaldiode (1N914) tar omtrent det samme, men bytter raskere. En rask diode (UF4007) bytter enda raskere. En Schottky-diode (1N5822, BAT85) sløser bare rundt 0,2 til 0,4 V, så den passer til lave spenninger. En germaniumdiode tar rundt 0,3 V. Alle blokkerer strøm feil vei.
