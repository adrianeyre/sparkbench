## title

Leggere la tensione di una batteria

## summary

Un modulo sensore di tensione riduce la tensione di una batteria in modo che una scheda a 5 V possa leggerla. Aggiungi un avviso di batteria scarica.

## complete

Il tuo controllo della batteria funziona. Dentro il modulo, due resistori dividono la tensione della batteria per cinque, quindi 9 V diventano 1,8 V sul piedino S, che la scheda può leggere su A0. Il programma moltiplica per cinque per stampare la tensione vera, e accende il LED quando scende sotto 7,5 V.

## step:add-led

Il **modulo sensore di tensione** è già sul Banco, collegato alla batteria e al piedino **A0** della scheda. Aggiungi un **LED** rosso e un resistore da 220 Ω per l’avviso. Il resistore va dal piedino **D13** della scheda al piedino lungo del LED. Il piedino corto va vicino al filo nero. Premi **Avvia**. La batteria è nuova, quindi il LED resta spento.

## step:flatten-the-battery

Seleziona la batteria e abbassa la sua **Tensione** a 6 V, come se si stesse scaricando. La scheda stampa la nuova tensione e il LED si accende.

## tip:flatten-the-battery

Seleziona la batteria, poi abbassa la sua impostazione **Tensione** mentre il circuito è in funzione.

## hint:needs-led

Trascina un **LED** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:s-not-on-a0

Il Filo S del modulo deve arrivare al piedino **A0** della scheda. È già collegato: non spostarlo.

## hint:led-not-on-d13

Il resistore e il LED devono formare una catena dal piedino **D13** della scheda al filo nero. Il piedino lungo del LED guarda verso il resistore.

## hint:led-dark

Il LED è acceso, ma la batteria è nuova. Controlla i piedini del LED.

## hint:led-lit-early

Il LED è acceso, ma la batteria è nuova. Controlla i piedini del LED.

## hint:no-reading

La scheda non ha stampato nessuna tensione. Premi **Avvia** e aspetta un momento.

## hint:led-lit

La corrente del LED non è ancora giusta.

## hint:battery-still-good

Il LED è spento. Seleziona la batteria e abbassa la sua **Tensione** sotto 7,5 V.

## deeper:divide-by-five

I due resistori del modulo sono da 30 kΩ e 7,5 kΩ. Quello piccolo prende un quinto della tensione. Fino a 25 V danno fino a 5 V su S, quindi il modulo legge fino a 25 V su una scheda a 5 V. Non collegare mai il + di una batteria direttamente a un piedino di una scheda.
