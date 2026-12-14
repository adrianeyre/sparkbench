## title

Calcoli con i chip timer

## summary

I 555 CMOS e l’ICM7556 hanno lo stesso punto dei due terzi. Prevedi cosa pilotano.

## question:icm7555-control

Dentro un ICM7555, tre resistenze uguali dividono l’alimentazione. A 9 V, qual è la tensione sul pin 5 (control)?

## explain:icm7555-control

Il pin 5 sta ai due terzi dell’alimentazione: 2 ÷ 3 × 9 V = 6 V.

## question:tlc555-control

Un TLC555 funziona a 5 V. Qual è la tensione sul suo pin 5 (control)?

## explain:tlc555-control

I due terzi di 5 V sono circa 3,3 V.

## question:lmc555-led

Un LMC555 a 5 V ha l’uscita tenuta alta, quasi a 5 V. Accende un LED verde tramite 220 Ω. Che corrente scorre?

## explain:lmc555-led

La resistenza riceve circa 5 − 2 = 3 V. Quindi 3 V ÷ 220 Ω sono circa 14 mA.

## question:icm7556-control

Un ICM7556 contiene due timer. A 9 V, qual è la tensione sul pin 3, il pin control del primo timer?

## explain:icm7556-control

Ogni timer ha il suo punto dei due terzi: 2 ÷ 3 × 9 V = 6 V.

## question:icm7556-led

Sull’ICM7556 entrambe le uscite sono tenute alte, quasi a 9 V. Il secondo timer accende un LED verde tramite 220 Ω. Qual è la tensione sulla resistenza da 220 Ω?

## explain:icm7556-led

Il LED verde prende circa 2 V dei 9 V, quindi la resistenza riceve circa 7 V.
