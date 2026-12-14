## title

Scegli un sensore di luce

## summary

Una LDR lascia passare più corrente quanto più forte è la luce. Usa una LDR qualsiasi per far brillare un LED alla luce del giorno.

## complete

La tua LDR funziona come un interruttore di luce. Al buio ha una resistenza molto alta, quindi al LED arriva pochissima corrente. Con luce intensa la sua resistenza scende a poche centinaia di ohm e il LED si accende. Una GL5516 e una GL5539 fanno lo stesso lavoro, ma la GL5539 parte da una resistenza più alta.

## step:add-ldr

Aggiungi una **LDR**. Va bene una qualsiasi: il **Sensore di luce (LDR)**, la **LDR (GL5516)** o la **LDR (GL5539)**. Una gamba va vicino al filo rosso e l’altra vicino al resistore da 330 Ω. Premi **Avvia**, poi seleziona la LDR e imposta il suo **Livello di luce** a 1 lx, come se fosse notte. Il LED resta spento.

## step:shine-light

Adesso è giorno. Seleziona la LDR e alza il suo **Livello di luce** a 1000 lx. Il LED si accende.

## tip:shine-light

Seleziona la LDR, poi fai scorrere il **Livello di luce** verso l’alto mentre il Circuito è in funzione.

## hint:needs-ldr

Trascina una **LDR** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:ldr-not-in-loop

LDR, resistore e LED devono formare un unico anello dal filo rosso al filo nero. Metti una gamba della LDR vicino al filo rosso e l’altra vicino al resistore.

## hint:led-dark

Il LED è acceso, ma dovrebbe essere spento. Seleziona la LDR e imposta il **Livello di luce** a 1 lx.

## hint:too-bright

Il LED è acceso, ma dovrebbe essere spento. Seleziona la LDR e imposta il **Livello di luce** a 1 lx.

## hint:led-lit

La corrente del LED non è ancora giusta.

## hint:still-dark

Il LED è ancora spento. Seleziona la LDR e alza il **Livello di luce** mentre il Circuito è in funzione.

## deeper:ldr-curve

Una LDR è un pezzo di materiale la cui resistenza scende quando più luce libera più portatori di carica. La discesa è ripida: dieci volte più luce riduce la resistenza di circa tre o quattro volte. Una GL5516 ha circa 7 kΩ a 10 lx. Una GL5539 ha circa 50 kΩ a 10 lx, quindi serve più luce prima che il LED si accenda.
