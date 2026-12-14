## title

Guasti di alimentazione

## summary

Regolatori e alimentatori che danno la tensione sbagliata o nessuna. Trova l’errore.

## question:no-input

Il LED del regolatore resta spento. Quale filo è sbagliato?

## hint:no-input

Il piedino IN del regolatore è unito al binario +?

## explain:no-input

Il filo verso il piedino IN del regolatore non porta da nessuna parte. Nessuna tensione arriva al regolatore, quindi non esce niente.

## question:no-output

Il LED resta spento, ma l’alimentazione va bene. Quale parte è sbagliata?

## hint:no-output

Un regolatore ha bisogno di tutti e tre i piedini collegati. Quale piedino è da solo?

## explain:no-output

Il piedino OUT è in una riga a sé, quindi nulla lo unisce al LED. Il regolatore funziona, ma la sua tensione non raggiunge mai il carico.

## question:output-short

Il LED resta spento e il regolatore si scalda. Cosa c’è che non va?

## hint:output-short

C’è qualcosa che unisce l’uscita del regolatore direttamente al binario −?

## explain:output-short

Questo filo unisce l’uscita direttamente al binario −. Il regolatore è in cortocircuito, e si scalda cercando di spingere corrente attraverso di esso.

## question:cap-backwards

Il grosso condensatore sull’ingresso del regolatore si gonfia e si guasta. Cosa c’è che non va?

## hint:cap-backwards

Un condensatore elettrolitico ha un piedino + lungo. In che verso è rivolto?

## explain:cap-backwards

Il condensatore è al contrario. Uno elettrolitico sopporta solo circa 1 V al contrario, quindi si danneggia.

## question:supply-too-low

Questo 7805 dovrebbe dare 5 V, ma la sua uscita è più bassa e il LED è debole. Quale parte è sbagliata?

## hint:supply-too-low

Un 7805 ha bisogno di almeno 7 V all’ingresso. Cosa riceve?

## explain:supply-too-low

L’alimentatore da banco è impostato a 3 V. Un 7805 ha bisogno di circa 2 V in più della sua uscita, quindi da lì non può arrivare a 5 V. Alza l’alimentatore a 9 V o più.

## question:led-too-much

Il LED sulla batteria lampeggia e muore. Quale parte è sbagliata?

## hint:led-too-much

Controlla il valore del resistore.

## explain:led-too-much

Il resistore è solo da 1 Ω. Allora un portabatterie da 6 V spinge molta troppa corrente nel LED, e si brucia. Circa 330 Ω è giusto.
