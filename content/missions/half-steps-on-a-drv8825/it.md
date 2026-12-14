## title

Mezzi passi con un DRV8825

## summary

Un DRV8825 può fare passi più piccoli quando porti il suo pin M0 a livello alto. Collegalo a 5 V e conta i giri.

## complete

M0 alto mette il DRV8825 in modalità mezzo passo: 400 passi fanno un giro. Il motore è più fluido, e il programma ha contato i giri sul Monitor seriale. Il DRV8825 crea da solo la sua alimentazione logica dai 12 V del motore, quindi non ha bisogno di un filo VDD.

## step:add-driver

Aggiungi un **driver DRV8825**. I suoi pin STEP e DIR vanno ai pin 3 e 4 della scheda. Il suo pin VMOT va vicino al filo rosso e il suo pin GND vicino al filo nero. I suoi quattro pin della bobina vanno al NEMA 17.

## step:join-m0

Aggiungi un Filo dal pin **M0** del driver al pin **5V** della scheda. Premi **Avvia**: il Monitor seriale conta i giri, e il motore fa mezzi passi.

## hint:needs-driver

Trascina un **driver DRV8825** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:step-not-on-pin

Lo STEP del driver deve stare nella stessa colonna del pin 3 della scheda.

## hint:dir-not-on-pin

Il DIR del driver deve stare nella stessa colonna del pin 4 della scheda.

## hint:vmot-not-to-plus

Il VMOT del driver deve stare nella stessa colonna del filo rosso.

## hint:gnd-not-to-minus

Il GND del driver deve stare nella stessa colonna del filo nero.

## hint:m0-not-high

L’M0 del driver deve essere unito con un Filo al pin 5V della scheda.

## hint:motor-current

Il motore non riceve ancora la corrente giusta.

## hint:motor-still

Nessuna corrente arriva al motore. Controlla che i quattro pin della bobina arrivino al NEMA 17.

## hint:no-turns

Il conteggio dei giri non ha ancora raggiunto 1. Lascia andare ancora un po’.

## deeper:m-pins

I tre pin M0, M1 e M2 scelgono la dimensione del passo. Tutti bassi sono passi interi. M0 alto sono mezzi passi. Più pin alti danno quarti, ottavi, sedicesimi e trentaduesimi di passo. Ogni dimezzamento dà il doppio dei passi per un giro.
