## title

Pilotare un motore

## summary

Un transistor comanda un motore, e un diodo cattura il colpo quando si ferma.

## overview

Un motore ha bisogno di molta più corrente di un LED. Un piccolo interruttore o un pin di un microcontrollore non può portarla. Così un **transistor** fa il lavoro pesante. Una piccola corrente nella sua base lascia passare una grande corrente nel motore.

Un motore è anche una bobina di filo. Quando tagli la corrente, la bobina spinge indietro. Crea un picco di tensione breve e alto. È il **colpo**. Può rompere il transistor.

Un **diodo di ricircolo** risolve il problema. Sta ai capi del motore, al contrario. Normalmente non fa nulla. Quando arriva il colpo, dà alla corrente un percorso sicuro intorno alla bobina.

## components

- **Pacco batterie**: 4 pile AA, circa 6 V.
- **Interruttore**: sostituisce un pulsante o un pin di un microcontrollore. Parte spento.
- **Resistore di base**: 2,2 kΩ. Limita la corrente di base.
- **Transistor Darlington**: un TIP120. Comanda il motore.
- **Motore DC**: il carico.
- **Diodo raddrizzatore**: il diodo di ricircolo, ai capi del motore.

## circuit

Premi **Avvia**. Il motore è fermo.

Seleziona l’interruttore e spunta **Interruttore acceso**. Il motore si avvia. Ci mette un momento, perché ha del peso da muovere.

Spegni di nuovo. Il motore rallenta fino a fermarsi. Il diodo prende il colpo, così il transistor resta al sicuro.

## maths

Il resistore di base fissa la corrente di base. Il Darlington ha bisogno di circa 1,4 V:

$$ I_B = (V − 1.4) / R_B $$

Sono circa {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. Il transistor la trasforma in una corrente del motore molto più grande.

Un motore che gira produce una tensione propria, la **forza controelettromotrice**. Spinge contro la batteria. Quindi un motore in marcia assorbe meno corrente di uno bloccato. In questo momento il motore assorbe {{ I(motor) }}, e la sua potenza è {{ P(motor) }}.

## deeper:speed

Per cambiare la velocità di un motore, accendilo e spegnilo molto velocemente. Si chiama **PWM**. Se resta acceso metà del tempo, il motore riceve circa metà della potenza. Qui il diodo conta ancora di più, perché il colpo arriva a ogni ciclo.
