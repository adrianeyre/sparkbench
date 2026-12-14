## title

Uscite dei moduli a riposo

## summary

Ogni modulo non rileva nulla di insolito. Prevedi la tensione sul suo pin OUT, o la corrente che lascia passare in un LED.

## question:flame-at-rest

Un modulo sensore di fiamma ha un’alimentazione di 5 V e non vede alcuna fiamma. Qual è la tensione sul suo pin OUT?

## explain:flame-at-rest

Un sensore di fiamma porta OUT in basso solo quando vede una fiamma. A riposo, un resistore interno tiene OUT in alto, al valore dell’alimentazione: 5 V.

## question:line-sensor-over-white

Un sensore segui-linea ha un’alimentazione di 5 V e si trova a 10 cm sopra un foglio di carta. Qual è la tensione sul suo pin OUT?

## explain:line-sensor-over-white

Il sensore porta OUT in basso solo quando è molto vicino a una superficie. A 10 cm, un resistore interno tiene OUT in alto, al valore dell’alimentazione: 5 V.

## question:knock-at-rest

Un modulo sensore di urto ha un’alimentazione di 5 V e nessuno bussa. Qual è la tensione sul suo pin OUT?

## explain:knock-at-rest

Un sensore di urto porta OUT in basso quando sente un colpo. A riposo un resistore tiene OUT in alto, al valore dell’alimentazione: 5 V.

## question:reed-module-no-magnet

Un modulo con interruttore reed ha un’alimentazione di 3,3 V e non c’è nessun magnete vicino. Qual è la tensione sul suo pin OUT?

## explain:reed-module-no-magnet

Un magnete porta OUT in basso chiudendo l’interruttore reed. Senza magnete, un resistore tiene OUT in alto, al valore dell’alimentazione: 3,3 V.

## question:heat-switch-cool

Un modulo interruttore termico tiene OUT in basso in una stanza fresca. Un resistore da 330 Ω e un LED rosso vanno dall’alimentazione a 5 V a OUT. Il LED fa cadere circa 1,8 V. Quale corrente scorre?

## explain:heat-switch-cool

In una stanza fresca l’interruttore del modulo collega OUT a massa, quindi la corrente ha una strada per tornare. Il resistore ha ai suoi capi 5 − 1,8 = 3,2 V. 3,2 V ÷ 330 Ω fanno circa 9,7 mA.

## question:gas-in-clean-air

Un modulo sensore di gas tiene OUT in basso nell’aria pulita. Un resistore da 470 Ω e un LED rosso vanno dall’alimentazione a 9 V a OUT. Il LED fa cadere circa 1,8 V. Quale corrente scorre?

## explain:gas-in-clean-air

Nell’aria pulita l’interruttore del modulo collega OUT a massa. Il resistore ha ai suoi capi 9 − 1,8 = 7,2 V. 7,2 V ÷ 470 Ω fanno circa 15 mA.

## question:water-module-dry

Un modulo sensore d’acqua tiene OUT in basso finché i suoi pad sono asciutti. Un resistore da 1 kΩ e un LED rosso vanno dall’alimentazione a 5 V a OUT. Il LED fa cadere circa 1,8 V. Quale corrente scorre?

## explain:water-module-dry

Finché i pad sono asciutti, l’interruttore del modulo collega OUT a massa. Il resistore ha ai suoi capi 5 − 1,8 = 3,2 V. 3,2 V ÷ 1000 Ω fanno 3,2 mA.

## question:voltage-module-on-nine

Un modulo sensore di tensione misura una batteria da 9 V. Divide la tensione per 5. Qual è la tensione sul suo pin S?

## explain:voltage-module-on-nine

I due resistori del modulo si dividono la tensione della batteria in un rapporto di 4 a 1. Il pin S riceve un quinto di 9 V: 1,8 V.
