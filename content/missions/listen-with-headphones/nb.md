## title

Lytt med hodetelefoner

## summary

Øretelefoner og hodetelefoner er så følsomme at et svakt signal er nok. En motstand holder 555-en trygg.

## complete

Du kan høre tonen i hodetelefonene dine. 1 kΩ-motstanden holder strømmen lav, omtrent 5 mA, som er mer enn nok til en 16 Ω hodetelefonspole. En summer ville vært stille med så lite. En så lett spole lager lyd selv av et lite dytt.

## step:add-resistor

555-timeren er klar og lager en tone. Legg til en **motstand** fra timerens utgang (pinne 3) til en ledig kolonne. Verdien 1 kΩ er helt riktig.

## step:add-phones

Legg til **hodetelefoner** fra motstandens frie ben til −-skinnen. En **øretelefon** går også bra. +-benet går til motstanden. Trykk på **Kjør**.

## hint:needs-resistor

Dra en **motstand** fra skuffen **Deler**. Verdien er 1 kΩ.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:resistor-not-on-output

Det ene benet på motstanden må dele kolonne med timerens utgang, pinne 3.

## hint:needs-phones

Dra **hodetelefoner** eller en **øretelefon** fra skuffen **Deler**.

## hint:phones-not-in-chain

Kjeden må gå slik: pinne 3, motstanden, hodetelefonenes +-ben, hodetelefonenes −-ben, −-skinnen.

## hint:keep-running

La kretsen kjøre litt lenger.

## hint:no-sound

Nesten ingen strøm går. Sjekk benene på hodetelefonene og motstanden.

## hint:stuck-on

Strøm går hele tiden. Sjekk at timeren har kondensatoren sin.

## deeper:sensitive-coil

Hodetelefoner er 16 Ω og en øretelefon er omtrent 32 Ω. Med 1 kΩ-motstanden er strømmen

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

Spenningen over hodetelefonene er bare omtrent 70 mV. En så lett spole flytter en liten kjegle, og det er alt øret ditt trenger.
