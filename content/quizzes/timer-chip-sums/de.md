## title

Timer-Chip-Rechnungen

## summary

Die CMOS-555er und der ICM7556 haben denselben Zwei-Drittel-Punkt. Sage voraus, was sie ansteuern.

## question:icm7555-control

Im Inneren eines ICM7555 teilen drei gleiche Widerstände die Versorgung. Welche Spannung liegt bei 9 V an Pin 5 (Control)?

## explain:icm7555-control

Pin 5 liegt bei zwei Dritteln der Versorgung: 2 ÷ 3 × 9 V = 6 V.

## question:tlc555-control

Ein TLC555 läuft mit 5 V. Welche Spannung liegt an seinem Pin 5 (Control)?

## explain:tlc555-control

Zwei Drittel von 5 V sind etwa 3,3 V.

## question:lmc555-led

Ein LMC555 an 5 V hat seinen Ausgang auf high gehalten, fast bei 5 V. Er lässt eine grüne LED über 220 Ω leuchten. Welcher Strom fließt?

## explain:lmc555-led

Der Widerstand bekommt etwa 5 − 2 = 3 V. Also sind 3 V ÷ 220 Ω etwa 14 mA.

## question:icm7556-control

Ein ICM7556 enthält zwei Timer. Welche Spannung liegt bei 9 V an Pin 3, dem Control-Pin des ersten Timers?

## explain:icm7556-control

Jeder Timer hat seinen eigenen Zwei-Drittel-Punkt: 2 ÷ 3 × 9 V = 6 V.

## question:icm7556-led

Beim ICM7556 sind beide Ausgänge auf high gehalten, fast bei 9 V. Der zweite Timer lässt eine grüne LED über 220 Ω leuchten. Welche Spannung liegt am 220-Ω-Widerstand?

## explain:icm7556-led

Die grüne LED nimmt etwa 2 V der 9 V, also bekommt der Widerstand etwa 7 V.
