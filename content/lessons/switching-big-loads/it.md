## title

Comandare carichi grandi

## summary

Un piccolo segnale aziona un relè, e il relè comanda un carico separato.

## overview

Un pin o un pulsante può dare solo poca corrente. Una lampada, un motore o una stufa ne chiedono molta di più. Per questo usiamo un **interruttore comandato da un altro circuito**.

Ci sono due modi principali.

- Un **transistor** non ha parti in movimento. È veloce e piccolo. Ma fa passare la corrente in un solo verso e ha una piccola caduta di tensione.
- Un **relè** è una bobina che tira un contatto metallico. Dentro ha un vero interruttore. Tiene il carico separato dal segnale. È più lento e fa clic.

Qui un transistor comanda la bobina del relè. I contatti del relè accendono poi le luci. Si vedono le due idee lavorare insieme.

## components

- **Alimentatore CC**: 5 V.
- **Pulsante**: il piccolo segnale.
- **Resistore di base**: 4,7 kΩ.
- **Transistor NPN**: comanda la bobina del relè.
- **Relè**: la bobina tira un contatto. COM è il contatto centrale. NC è chiuso a riposo. NO si chiude quando la bobina è attiva.
- **Diodo di ricircolo**: ai capi della bobina, per assorbire il picco.
- **Due LED**: rosso su NC e verde su NO. Ognuno ha un resistore da 330 Ω.

## circuit

Premi **Avvia**. Il relè è a riposo, quindi la luce rossa è accesa.

Tieni premuto il pulsante. Il transistor si accende, la bobina riceve corrente e il contatto commuta. Il rosso si spegne e il verde si accende.

Lascia. Il relè ricade e il rosso torna. Forse vedrai il diodo assorbire il picco.

## maths

Il pulsante deve portare solo la corrente di base:

$$ I_B = (V − 0.7) / R_B $$

Sono circa {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. La bobina ne prende molta di più, circa 70 mA. Il transistor colma la differenza.

I contatti del relè possono portare fino a 10 A. Quindi una piccola pressione comanda un carico molto più grande di quello che il pulsante potrebbe reggere. Il circuito del carico ha anche un suo percorso, separato dalla bobina.

## deeper:thyristor

Un **tiristore** è un interruttore che si autoblocca. Un piccolo impulso lo accende e resta acceso finché la corrente non si ferma. Si usa per carichi grandi, come i regolatori di luce della rete. Questo simulatore non ha ancora un tiristore, quindi qui il lavoro lo fa un relè o un transistor.
