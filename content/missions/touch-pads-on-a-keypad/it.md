## title

Aree touch su un tastierino

## summary

Un MPR121 percepisce un dito vicino a una delle dodici aree senza parti in movimento. Una scheda elenca le aree che tocchi.

## complete

Il tuo tastierino touch funziona. Il chip MPR121 percepisce la minuscola variazione in ogni area quando un dito si avvicina. La scheda gli chiede via I2C quali aree sono toccate, stampa il numero di ciascuna e accende il LED finché una qualsiasi area è toccata.

## step:add-led

Il **tastierino touch (MPR121)** è già sul Banco, collegato alla scheda: VCC a **3V3**, SDA ad **A4** e SCL ad **A5**. Aggiungi un **LED** rosso e un resistore da 220 Ω per mostrare un tocco. Il resistore va dal piedino **D13** della scheda alla gamba lunga del LED. La gamba corta va vicino al filo nero.

## step:touch-a-pad

Premi **Avvia**. Seleziona il tastierino e premi **Area touch 5**. La scheda stampa che l’area è stata toccata e il LED si accende.

## tip:touch-a-pad

Premi **Avvia**, poi seleziona il tastierino e premi **Area touch 5**.

## hint:needs-led

Trascina un **LED** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:keypad-sda-not-on-a4

Il Filo SDA del tastierino deve arrivare al piedino **A4** della scheda. È già collegato: non spostarlo.

## hint:led-not-on-d13

Il resistore e il LED devono formare una catena dal piedino **D13** della scheda al filo nero. La gamba lunga del LED è rivolta verso il resistore.

## hint:no-touch

La scheda non ha visto nessun tocco. Premi **Avvia**, poi premi **Area touch 5**.

## hint:led-lit

La corrente del LED non è ancora giusta.

## hint:no-touch-seen

Il LED è spento. Premi **Avvia**, seleziona il tastierino e premi **Area touch 5**.

## deeper:capacitive-touch

Un dito vicino a un’area le aggiunge un pochino di capacità. L’MPR121 carica e scarica ogni area molte volte al secondo e nota la variazione. Non serve premere niente, e l’area può stare dietro un sottile strato di plastica.
