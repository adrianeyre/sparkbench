<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **DAC0808** è un convertitore digitale-analogico (DAC) a 8 bit. Legge un numero da 0 a 255 sui suoi pin da A1 ad A8, dove A1 è il bit più significativo. Il suo pin IOUT poi assorbe quel numero di 256esimi della corrente di riferimento. La corrente di riferimento è quella che entra in VREF(+) attraverso una resistenza, per esempio 10 kΩ da 5 V per 0,5 mA.

È un chip a 16 pin. VCC accetta +5 V, e **VEE** ha bisogno di un'alimentazione negativa, per esempio −9 V. Questo permette a IOUT di lavorare a 0 V. IOUT dà una corrente, non una tensione, quindi di solito alimenta l'ingresso − di un amplificatore operazionale. Una resistenza dall'uscita dell'amplificatore operazionale a quell'ingresso trasforma la corrente in tensione: 0,5 mA attraverso 5 kΩ fa 2,5 V.

Una scheda può scrivere un numero sui suoi otto pin e ottenere una tensione stabile. Cambia il numero velocemente e crea rampe, triangoli e onde sinusoidali.
