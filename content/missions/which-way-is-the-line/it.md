<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Da che parte è la linea?

## summary

Monta una barra di sensori di linea sotto il robot. Vede da che parte si trova la linea nera, e il robot gira verso di essa.

## complete

Il tuo robot ha trovato la linea e l’ha seguita fino alla fine. All’inizio solo il sensore a sinistra del centro vedeva il nastro. Il programma ha fermato la ruota sinistra, così il robot ha girato a sinistra sulla linea.

## step:add-array

Aggiungi la **barra di sensori di linea a 5 canali**. I suoi cinque sensori sono in fila sotto la parte anteriore del robot. Ogni uscita va a HIGH sopra una linea nera. I suoi Fili verso la scheda sono già lì.

## step:find-the-line

Apri l’**Arena** e premi **Avvia**. Il robot parte appena a destra della linea. Dovrebbe girare a sinistra sulla linea e poi seguirla fino alla zona traguardo alla fine.

## tip:find-the-line

Scegli **Arena** sopra il Banco, poi premi **Avvia**. Se avvii sul Banco, il robot resta sollevato e non può muoversi. Se succede, premi **Reimposta** e avvia di nuovo nell’Arena.

## hint:needs-array

Aggiungi la barra di sensori di linea a 5 canali dal cassetto delle parti.

## hint:array-unpowered

Il VCC della barra deve essere collegato al 5V della scheda. Metti la barra dove la mostra il suggerimento trasparente.

## hint:left-not-on-board

L’uscita D2 della barra deve essere collegata al pin 3 della scheda. Metti la barra dove la mostra il suggerimento trasparente.

## hint:middle-not-on-board

L’uscita D3 della barra deve essere collegata al pin 10 della scheda. Metti la barra dove la mostra il suggerimento trasparente.

## hint:right-not-on-board

L’uscita D4 della barra deve essere collegata al pin 11 della scheda. Metti la barra dove la mostra il suggerimento trasparente.

## hint:missed-the-end

Il robot non è arrivato alla fine della linea. Controlla di aver avviato nell’Arena.

## hint:lost-the-line

Il robot è uscito dalla linea. Controlla i Fili della barra: il sensore sinistro deve andare al pin 3 e quello destro al pin 11.

## deeper:infrared-reflection

Ogni sensore ha un LED a infrarossi e un sensore di luce uno accanto all’altro. Il nastro bianco e un pavimento chiaro rimandano indietro quasi tutta la luce. Il nastro nero la assorbe. Un comparatore sulla barra trasforma ogni lettura in HIGH (scuro) o LOW (chiaro). La manopola **Sensibilità** decide dove scatta.
