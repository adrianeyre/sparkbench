## title

Calcoli con amplificatori operazionali quadrupli e comparatori

## summary

Il TL074 segue le regole dell’LM324. L’LM2903 e l’LM2901 portano le loro uscite a livello basso.

## question:tl074-follower

Un amplificatore operazionale in un TL074 è un inseguitore. Il suo ingresso viene da 10 kΩ sopra 20 kΩ a 9 V. Qual è la tensione sulla sua uscita (piedino 1)?

## explain:tl074-follower

L’ingresso è due terzi di 9 V: 6 V. L’inseguitore lo copia, quindi l’uscita è 6 V.

## question:tl074-gain-load

Un amplificatore operazionale in un TL074 ha un guadagno di 2 e un ingresso di 1,5 V. Che corrente scorre in un carico da 2,2 kΩ sulla sua uscita?

## explain:tl074-gain-load

L’uscita è 2 × 1,5 V = 3 V. Il carico porta 3 V ÷ 2200 Ω, circa 1,4 mA.

## question:lm2903-plus

L’ingresso + di un LM2903 viene da 10 kΩ sopra 4,7 kΩ, a 9 V. Qual è la tensione sul suo ingresso +?

## explain:lm2903-plus

I 4,7 kΩ prendono 4,7 ÷ 14,7 di 9 V, cioè circa 2,9 V.

## question:lm2903-led

L’ingresso + dell’LM2903 (2,9 V) è sotto il suo ingresso − (4,5 V), quindi la sua uscita va a livello basso. Un LED giallo e 1 kΩ sono collegati da +9 V all’uscita. Che corrente scorre nel LED?

## explain:lm2903-led

Un’uscita bassa si comporta come un interruttore verso −. Il resistore prende circa 9 − 1,8 = 7,2 V, quindi 7,2 V ÷ 1000 Ω sono circa 7,2 mA.

## question:lm2901-led

Un LM2901 è montato allo stesso modo, con il suo LED verde su 470 Ω. La sua uscita va a livello basso. Che corrente scorre nel LED?

## explain:lm2901-led

Il resistore prende circa 9 − 2 = 7 V, quindi 7 V ÷ 470 Ω sono circa 15 mA.

## question:lm2901-resistor

Con l’uscita dell’LM2901 bassa, qual è la tensione ai capi del resistore da 470 Ω del LED?

## explain:lm2901-resistor

Il LED verde prende circa 2 V dei 9 V, e l’uscita bassa ne prende quasi zero. Il resistore prende circa 7 V.
