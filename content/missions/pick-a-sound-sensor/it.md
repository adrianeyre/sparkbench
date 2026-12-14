## title

Scegli un sensore di suono

## summary

Un modulo sensore di suono alza la sua uscita quando sente un rumore forte. Usalo per far lampeggiare un LED con un applauso.

## complete

La tua luce da applauso funziona. Il microfono del modulo ascolta, e OUT va alto quando il suono supera il suo livello. Il LED si accende finché OUT è alto. Un sensore di colpi è fatto per sentire un colpo su una superficie e invece tira la sua uscita in basso, quindi il suo LED andrebbe al contrario.

## step:add-module

Aggiungi un modulo **sensore di suono**. Vanno bene il **Sensore di suono** o il **Modulo sensore di suono grande**. Il suo VCC va vicino al filo rosso, il suo GND vicino al filo nero e il suo OUT vicino al resistore da 330 Ω. Premi **Avvia**. La stanza è silenziosa, quindi il LED resta spento.

## step:clap

Seleziona il modulo e abbassa il **Silenzio** al 10 %, come se qualcuno battesse le mani. Il LED si accende.

## tip:clap

Seleziona il modulo, poi fai scorrere il **Silenzio** verso il basso mentre il circuito è in funzione.

## hint:needs-module

Trascina un modulo **sensore di suono** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:vcc-not-to-plus

Il VCC del modulo deve condividere una colonna con il filo rosso.

## hint:gnd-not-to-minus

Il GND del modulo deve condividere una colonna con il filo nero.

## hint:out-not-to-led

L’OUT del modulo deve condividere una colonna con il resistore da 330 Ω.

## hint:led-dark

Il LED è acceso, ma la stanza è silenziosa. Controlla che OUT non sia unito al filo rosso.

## hint:led-lit-early

Il LED è acceso, ma la stanza è silenziosa. Controlla che OUT non sia unito al filo rosso.

## hint:led-lit

La corrente del LED non è ancora giusta.

## hint:too-quiet

Il LED è ancora spento. Seleziona il modulo e abbassa il **Silenzio** al 10 %.

## deeper:sensitivity-dial

Un vero modulo audio ha una piccola manopolina che regola quanto forte deve essere un suono. Qui lo stimolo **Silenzio** rappresenta il livello sonoro: poco silenzio vuol dire rumore forte. Il sensore di suono commuta al 40 %, quello grande al 60 % e il sensore di colpi al 20 %.
