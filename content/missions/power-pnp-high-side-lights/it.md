## title

Luci sul lato alto con PNP di potenza

## summary

Un transistor PNP di potenza comanda carichi dal lato +. Usane uno per accendere due LED insieme.

## complete

Le tue luci funzionano. La base è tenuta alta, quindi partono spente. Il pulsante tira giù la base, e il transistor PNP di potenza lascia scorrere corrente da + a entrambi i LED. Un TIP32C, un TIP42C o un BD140 farebbero tutti questo lavoro.

## step:add-pnp

Aggiungi un **transistor PNP di potenza**. Un **TIP32C** è un buon inizio. Va bene anche un **TIP42C** o un **BD140**. Il suo emettitore (E) va al filo rosso. La sua base (B) va tra i due resistori da 4,7 kΩ. Il suo collettore (C) va dove si incontrano i due resistori da 470 Ω. Premi **Avvia**. I LED restano spenti.

## step:add-button

Aggiungi un **pulsante** dal resistore da 4,7 kΩ inferiore al filo nero. Premi **Avvia** e tienilo con **Tieni premuto**. Entrambi i LED si accendono.

## hint:needs-pnp

Trascina un transistor PNP di potenza dal cassetto **Parti**. Un TIP32C è una buona scelta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:emitter-not-to-plus

L'emettitore (E) di un PNP va a +. Mettilo nella colonna del filo rosso.

## hint:base-not-to-divider

La base (B) deve condividere una colonna con il punto tra i due resistori da 4,7 kΩ.

## hint:collector-not-to-leds

Il collettore (C) deve condividere una colonna con i resistori da 470 Ω dei LED.

## hint:led-on-too-soon

I LED sono accesi prima di premere il pulsante. Controlla i piedini: emettitore a +, base ai resistori.

## hint:needs-button

Trascina un pulsante dal cassetto **Parti**.

## hint:led-current

La corrente dei LED non è ancora giusta.

## hint:led-off

I LED sono spenti. Tieni il pulsante con **Tieni premuto**.

## deeper:complementary

Un NPN di potenza e un PNP di potenza sono una **coppia complementare**: il TIP31C e il TIP32C, il TIP41C e il TIP42C, il BD139 e il BD140. Uno commuta sul lato − e l'altro sul lato +. Mettili insieme e un circuito può spingere la corrente fuori e tirarla indietro.
