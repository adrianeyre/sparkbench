## title

To blinkere på en 556

## summary

En 556 rummer to 555-timere. To chips kan klare dette job, og hver halvdel blinker med sin egen LED.

## complete

Begge halvdele blinker. De deler strøm, men hver har sine egne modstande og sin egen kondensator, så hver holder sin egen tid. En 556 eller en ICM7556 kunne klare dette job.

## step:add-chip

To sæt modstande er klar, ét til hver timer. Tilføj en **dobbelt timer**. En **556** er en god start. En **ICM7556** duer også. Ben 14 går til den røde ledning og ben 7 til den sorte ledning. Ben 4 og 10 går også til den røde ledning. Timer ét bruger ben 1, 2, 5 og 6. Timer to bruger ben 8, 9, 12 og 13.

## step:add-capacitors

Tilføj to **kondensatorer**, én for enden af hver lang modstand, til den sorte ledning. Hvert +-ben sidder ved sin modstand. Vælg hver og sæt dens **Kapacitans** til 22 µF. Tilføj også de to **LED'er**, fra hver 470 Ω modstand til den sorte ledning. Tryk på **Kør**, og se dem begge blinke.

## hint:needs-chip

Træk en dobbelt timer fra skuffen **Dele**. En 556 er et godt valg.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:no-power

Ben 14 skal dele kolonne med den røde ledning.

## hint:no-ground

Ben 7 skal dele kolonne med den sorte ledning.

## hint:first-timer-wrong

Ben 1, den første timers afladningsben, skal dele kolonne med 1 kΩ modstanden.

## hint:needs-two-capacitors

Tilføj to kondensatorer, én til hver timer.

## hint:needs-two-leds

Tilføj to LED'er, én til hver timer.

## hint:first-cap-plus

En kondensators +-ben skal forbindes til enden af 22 kΩ modstanden, ved den første timers tærskelben (ben 2).

## hint:second-cap-plus

En kondensators +-ben skal forbindes til enden af 47 kΩ modstanden, ved den anden timers tærskelben (ben 12).

## hint:keep-running

Lad den køre et par sekunder, så du kan se LED'erne blinke.

## hint:never-on

LED'en er ikke tændt endnu. Tjek, at dens lange ben sidder ved modstanden.

## hint:never-off

LED'en bliver ved med at lyse. Tjek, at kondensatorerne er sat til 22 µF.

## deeper:two-halves

En 556 er to 555-timere i én chip med fælles strøm. Den første har en 22 kΩ modstand, så den blinker omkring dobbelt så hurtigt som den anden, som har en 47 kΩ modstand. ICM7556 er CMOS-udgaven med lavt strømforbrug og de samme ben.
