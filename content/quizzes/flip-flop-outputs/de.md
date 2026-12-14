## title

Flipflops gesetzt und gelöscht

## summary

Die Pins PRE und CLR eines Flipflops erzwingen seinen Ausgang ganz ohne Takt. Sage das Ergebnis voraus.

## question:d-hct74-preset

Bei einem 74HCT74 wird der PRE-Eingang (Pin 4) auf low gehalten. Das zwingt Q (Pin 5) auf high. Welche Spannung liegt an Q, mit einer Last von 10 kΩ?

## explain:d-hct74-preset

PRE ist ein low-aktiver Eingang: Ihn auf low zu ziehen setzt Q auf high, egal was Takt und D tun. Q liegt bei etwa 5 V.

## question:d-ls74-clear

Bei einem 74LS74 wird der CLR-Eingang (Pin 1) auf low gehalten. Das zwingt Q auf low, also geht Q̄ (Pin 6) auf high. Welcher Strom fließt in einer 1-kΩ-Last an Q̄?

## explain:d-ls74-clear

CLR ist low-aktiv: Ihn auf low zu ziehen löscht Q, also ist Q̄ high. Der 74LS-Ausgang verhält sich wie 100 Ω in Reihe mit 5 V: 5 V ÷ 1100 Ω sind etwa 4,5 mA.

## question:jk-hct112-clear

Bei einem 74HCT112 wird der CLR-Eingang (Pin 15) auf low gehalten. Das zwingt Q auf low, also geht Q̄ (Pin 6) auf high. Welche Spannung liegt an Q̄, mit einer Last von 10 kΩ?

## explain:jk-hct112-clear

CLR ist low-aktiv. Er löscht Q, also ist Q̄ high: etwa 5 V.

## question:jk-ls112-preset

Bei einem 74LS112 wird der PRE-Eingang (Pin 4) auf low gehalten. Das zwingt Q (Pin 5) auf high. Welcher Strom fließt in einer 1-kΩ-Last an Q?

## explain:jk-ls112-preset

PRE ist low-aktiv: Er setzt Q auf high. Der 74LS-Ausgang verhält sich wie 100 Ω in Reihe mit 5 V, also beträgt der Strom etwa 5 V ÷ 1100 Ω, 4,5 mA.
