<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **tastierino tattile** ha 12 piazzole, da 0 a 11, che sentono il tuo dito senza parti in movimento. Un chip in stile MPR121 misura ogni piazzola. Un dito vicino a una piazzola cambia quanta carica trattiene, e la sua lettura scende.

Il chip comunica via **I2C** all'indirizzo 0x5A, oppure da 0x5B a 0x5D se lo cambi. Il suo pin **IRQ** va LOW quando un tocco inizia o finisce. Si rilascia quando il programma legge quali piazzole sono toccate.

Funziona a 3,3 V. Collegarlo a 5 V può danneggiarlo.

Sul Banco, tocca una piazzola durante un'esecuzione per tenerla premuta.
