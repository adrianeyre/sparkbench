## title

To blinkere på en 556

## summary

En 556 rommer to 555-timere. To brikker kan gjøre denne jobben, og hver halvdel blinker med sin egen LED.

## complete

Begge halvdelene blinker. De deler strøm, men hver har sine egne motstander og sin egen kondensator, så hver holder sin egen tid. En 556 eller en ICM7556 kunne gjort denne jobben.

## step:add-chip

To sett med motstander er klare, ett for hver timer. Legg til en **dobbel timer**. En **556** er en god start. En **ICM7556** går også an. Pinne 14 går til den røde ledningen og pinne 7 til den svarte ledningen. Pinne 4 og 10 går også til den røde ledningen. Timer én bruker pinne 1, 2, 5 og 6. Timer to bruker pinne 8, 9, 12 og 13.

## step:add-capacitors

Legg til to **kondensatorer**, én for enden av hver lange motstand, til den svarte ledningen. Hvert +-ben sitter ved motstanden sin. Velg hver og sett **Kapasitans** til 22 µF. Legg også til de to **LED-ene**, fra hver 470 Ω motstand til den svarte ledningen. Trykk på **Kjør** og se begge blinke.

## hint:needs-chip

Dra en dobbel timer fra skuffen **Deler**. En 556 er et godt valg.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:no-power

Pinne 14 må dele kolonne med den røde ledningen.

## hint:no-ground

Pinne 7 må dele kolonne med den svarte ledningen.

## hint:first-timer-wrong

Pinne 1, utladingspinnen til den første timeren, må dele kolonne med 1 kΩ motstanden.

## hint:needs-two-capacitors

Legg til to kondensatorer, én for hver timer.

## hint:needs-two-leds

Legg til to LED-er, én for hver timer.

## hint:first-cap-plus

+-benet på en kondensator må kobles til enden av 22 kΩ motstanden, ved terskelpinnen til den første timeren (pinne 2).

## hint:second-cap-plus

+-benet på en kondensator må kobles til enden av 47 kΩ motstanden, ved terskelpinnen til den andre timeren (pinne 12).

## hint:keep-running

La den gå noen sekunder, så du kan se LED-ene blinke.

## hint:never-on

LED-en har ikke kommet på. Sjekk at det lange benet sitter ved motstanden.

## hint:never-off

LED-en forblir på. Sjekk at kondensatorene er satt til 22 µF.

## deeper:two-halves

En 556 er to 555-timere i én brikke, med felles strøm. Den første har en 22 kΩ motstand, så den blinker omtrent dobbelt så fort som den andre, som har en 47 kΩ motstand. ICM7556 er CMOS-versjonen med lavt strømforbruk, med de samme bena.
