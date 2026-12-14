<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Undgå forhindringer

## summary

Forbind robottens ultralydssensor med boardet, så dens program kan stoppe den, før den rammer en væg.

## complete

Din robot stoppede før væggen uden at røre den. Programmet sender et ping med sensoren cirka halvtreds gange i sekundet. Når ekkoet siger, at noget er tættere på end 20 cm, stopper den og drejer væk.

## step:add-echo-resistor

Sensorens **Echo**-ledning skal nå boardets ben 11 gennem en **modstand**. Modstanden beskytter benet, hvis noget går galt. Sæt modstanden der, hvor hintet viser.

## step:stop-in-time

Åbn **Arena**, og tryk på **Kør**. Robotten kører mod væggen. Den skal stoppe på målzonen, cirka 20 cm fra væggen, og aldrig røre den. Så drejer den væk.

## tip:stop-in-time

Vælg **Arena** over værkbænken, og tryk så på **Kør**. Hvis du starter på værkbænken, står robotten løftet op, så den ikke kan køre. Sker det, så tryk på **Nulstil** og kør igen i arenaen.

## hint:needs-resistor

Tag en modstand fra dele-skuffen.

## hint:echo-not-joined

Modstanden skal forbinde sensorens Echo-ledning med boardets ben 11. Sæt den der, hvor hintet viser.

## hint:missed-stop-zone

Robotten stoppede ikke på målzonen. Tjek, at du kører i arenaen.

## hint:hit-the-wall

Robotten rørte væggen. Uden et ekko kan programmet ikke se, hvor langt væk væggen er. Tjek, at modstanden forbinder Echo-ledningen med ben 11.

## deeper:speed-of-sound

Lyd bevæger sig cirka 343 meter i sekundet, eller 0.0343 cm i mikrosekundet. Pinget går hen til væggen og tilbage, så afstanden er ekkotiden × 0.0343 ÷ 2. Det er det samme som ekkotiden ÷ 58, sådan som programmet regner det ud.
