## title

Schermi che restano spenti

## summary

Ogni modulo è collegato in serie con un LED di alimentazione verde. Un errore ferma la corrente e il LED resta spento. Trova l'errore in ogni Circuito.

## question:ring-16-no-ground

Il LED di alimentazione è spento, e lo è anche l'anello da 16 LED. Quale parte si è staccata?

## hint:ring-16-no-ground

Controlla ciascuno dei pin di alimentazione dell'anello.

## explain:ring-16-no-ground

Il pin GND dell'anello è in una fila a parte. La corrente non ha una via di ritorno all'alimentazione, quindi non si accende niente.

## question:lcd2004-no-power

Il LED di alimentazione è spento, e l'LCD 20×4 non mostra niente. Cosa c'è che non va?

## hint:lcd2004-no-power

Il pin VCC dell'LCD è collegato a qualcosa?

## explain:lcd2004-no-power

Il pin VCC è in una fila a parte. Senza alimentazione il modulo e la retroilluminazione restano spenti, e il LED non ha dove mandare la sua corrente.

## question:nokia-no-return

Il LED della retroilluminazione dello schermo Nokia resta spento. Cosa c'è che non va?

## hint:nokia-no-return

Segui la corrente dal pin della retroilluminazione fino all'alimentazione.

## explain:nokia-no-return

Il pin GND è in una fila a parte. La corrente della retroilluminazione non ha una via di ritorno all'alimentazione, quindi il LED resta spento.

## question:sh1106-no-return

Il LED di alimentazione è spento, e lo è anche l'OLED da 1,3". Quale parte si è staccata?

## hint:sh1106-no-return

Controlla ciascuno dei pin di alimentazione dell'OLED.

## explain:sh1106-no-return

Il pin GND è in una fila a parte. La corrente non ha una via di ritorno all'alimentazione, quindi non si accende niente.

## question:tm1637-wrong-rail

Il LED di alimentazione è spento, e lo è anche il display del cronometro. Quale filo è sbagliato?

## hint:tm1637-wrong-rail

Controlla a quale binario è unito ogni filo di alimentazione.

## explain:tm1637-wrong-rail

Il filo GND è sul binario + invece che su −. Entrambe le estremità del percorso del LED sono allora alla stessa tensione, quindi non scorre corrente.

## question:strip-unplugged

Il LED di alimentazione è spento, e la striscia LED non si accende mai. Cosa c'è che non va?

## hint:strip-unplugged

La striscia ha entrambi i suoi fili di alimentazione?

## explain:strip-unplugged

Il filo GND della striscia non è inserito bene. Senza via di ritorno all'alimentazione, non scorre corrente.
