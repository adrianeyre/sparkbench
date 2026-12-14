## title

Un riferimento Zener

## summary

Un diodo Zener mantiene una tensione stabile. Ogni Zener ha il suo valore, come 3,3 V, 5,1 V o 12 V.

## complete

Lo Zener ha tenuto una tensione stabile ai suoi capi, e il resistore ha preso il resto dei 18 V. Ogni Zener mantiene il suo numero: uno da 3,3 V tiene circa 3,3 V, uno da 12 V circa 12 V. Un diodo TVS è uno Zener robusto che protegge un circuito dai picchi di tensione.

## step:add-zener

L'alimentazione è un **alimentatore DC** impostato a 18 V. Un resistore da 470 Ω porta a una colonna vuota. Aggiungi un **diodo Zener** da quella colonna a −, al contrario: la sua striscia va verso il resistore. Uno **Zener da 5,1 V** è un buon inizio. Vanno bene anche uno Zener da **3,3 V**, **4,7 V**, **6,2 V**, **9,1 V**, **12 V** o un **diodo TVS**. Premi **Avvia**.

## step:add-led

Aggiungi il **LED** dopo il resistore da 1 kΩ. Il suo piedino lungo va vicino al resistore. Premi **Avvia**. Il LED brilla con la tensione stabile che crea lo Zener.

## hint:needs-zener

Trascina un diodo Zener dal cassetto **Parti** sulla basetta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:zener-not-to-minus

L'estremità liscia dello Zener (l'anodo) deve unirsi alla linea −.

## hint:zener-not-to-resistor

La striscia dello Zener (il catodo) deve condividere una colonna con il resistore da 470 Ω.

## hint:zener-current

La corrente dello Zener non è ancora giusta.

## hint:zener-not-holding

Lo Zener non conduce in inversa. La sua striscia deve essere rivolta verso il resistore, e l'alimentatore deve dare 18 V.

## hint:zener-voltage

La tensione sullo Zener non è ancora giusta.

## hint:zener-high

La tensione è troppo alta. Lo Zener è nel verso giusto?

## hint:needs-led

Trascina un LED dal cassetto **Parti** sulla basetta.

## hint:led-not-in-place

Il LED va dal resistore da 1 kΩ a −, con il piedino lungo vicino al resistore.

## hint:led-current

La corrente del LED non è ancora giusta.

## hint:led-dark

Il LED è spento. È nel verso giusto?

## hint:supply-not-18

Seleziona l'alimentatore e imposta la sua **Tensione** a 18 V.

## deeper:zener-share

Al contrario, uno Zener si comporta come qualsiasi diodo: conduce a circa 0,7 V. Nel verso giusto, blocca finché la tensione ai suoi capi raggiunge il valore nominale, poi conduce forte e mantiene quella tensione. Il resistore prende la differenza: per uno Zener da 5,1 V su 18 V, il resistore da 470 Ω ha 12,9 V ai capi, quindi scorrono circa 27 mA.
