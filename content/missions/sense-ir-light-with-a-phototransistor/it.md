## title

Rileva la luce IR con un fototransistor

## summary

Un fototransistor IR lascia passare corrente quando la luce infrarossa lo colpisce. Usane uno per accendere un LED quando l’IR si oscura.

## complete

Il tuo rilevatore IR funziona. La luce infrarossa sul fototransistor lascia passare corrente dalla sua gamba C alla sua gamba E, quindi C resta basso. Interrompi l’infrarosso e smette di condurre. C sale e il transistor NPN accende il LED.

## step:add-photo

Aggiungi un **fototransistor IR**. La sua gamba C va nella colonna dove si incontrano i due resistori da 10 kΩ. La sua gamba E va vicino al filo nero. Premi **Avvia**. La luce IR è intensa, quindi il LED resta spento.

## step:cut-the-ir

Seleziona il fototransistor e abbassa la **Luce IR** a 0,01 mW/cm². Il LED si accende.

## tip:cut-the-ir

Seleziona il fototransistor, poi fai scorrere la **Luce IR** verso il basso mentre il Circuito è in funzione.

## hint:needs-photo

Trascina un **fototransistor IR** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:photo-not-in-loop

Nel fototransistor non passa corrente. La sua gamba C deve stare nella stessa colonna dei due resistori da 10 kΩ, e la sua gamba E in quella del filo nero.

## hint:e-not-to-minus

La gamba E del fototransistor deve stare nella stessa colonna del filo nero.

## hint:led-dark

Il LED è acceso, ma la luce IR è intensa. Controlla le gambe del fototransistor.

## hint:led-lit-early

Il LED è acceso, ma la luce IR è intensa. Controlla le gambe del fototransistor.

## hint:led-lit

La corrente del LED non è ancora giusta.

## hint:ir-still-bright

Il LED è ancora spento. Seleziona il fototransistor e abbassa la **Luce IR** a 0,01 mW/cm².

## deeper:invisible-light

I tuoi occhi non vedono la luce infrarossa, ma un fototransistor sì. La luce sulla sua regione di base genera una corrente, che viene amplificata come la corrente nella base di un transistor. Si usa nei telecomandi, nei sensori di linea e negli allarmi a barriera.
