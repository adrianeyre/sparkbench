## title

Calcoli sui motori del robot

## summary

Un portabatterie con quattro pile AA alimenta i motori delle ruote di un robot. Calcola che cosa ricevono i motori e il suo LED di stato.

## question:motor-voltage

Un portabatterie con quattro pile da 1,5 V alimenta entrambi i motori delle ruote tramite un interruttore, uno accanto all'altro (in parallelo). Quale tensione arriva al terminale L+ del motore sinistro?

## explain:motor-voltage

Quattro pile in serie danno 4 × 1,5 V = 6 V. In parallelo, ogni motore riceve tutti i 6 V, meno un po' che si perde dentro il portabatterie.

## question:motors-in-series

Ora i due motori sono in serie ai capi del portabatterie da 6 V: L− è collegato a R+. Quale tensione c'è nel punto tra i due?

## explain:motors-in-series

Due motori uguali in serie si dividono la tensione in parti uguali, come due resistori uguali. Ognuno prende 3 V, quindi il punto tra i due è a 3 V.

## question:red-status-led

Un LED di stato rosso (circa 2 V) e un resistore da 470 Ω sono collegati all'alimentazione da 6 V. Quanta corrente prende il LED?

## explain:red-status-led

Il resistore prende 6 V − 2 V = 4 V. Quindi 4 V ÷ 470 Ω ≈ 8,5 mA.

## question:green-status-led

Sostituiscilo con un LED di stato verde (circa 2,1 V) e un resistore da 330 Ω. Quanta corrente prende ora?

## explain:green-status-led

Il resistore prende 6 V − 2,1 V = 3,9 V. Quindi 3,9 V ÷ 330 Ω ≈ 12 mA.
