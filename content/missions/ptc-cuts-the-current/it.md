## title

Un PTC taglia la corrente

## summary

Un termistore PTC fa il contrario di un NTC: diventa più resistente quando si scalda. Usalo per proteggere un LED.

## complete

La tua protezione funziona. Un PTC freddo è di soli 1 kΩ, quindi il LED prende circa 5 mA. Quando il PTC si scalda a 100 °C, la sua resistenza sale a oltre 5 kΩ e la corrente scende a circa 1 mA. Ecco come un PTC protegge un circuito: più calore significa meno corrente, quindi si raffredda di nuovo.

## step:add-ptc

Aggiungi un **termistore PTC**. Un piedino va vicino al filo rosso e l’altro vicino al resistore da 470 Ω. Premi **Avvia**. È freddo, quindi il LED brilla.

## step:heat-it

Seleziona il PTC e alza la **Temperatura** a 100 °C. La sua resistenza sale, quindi la corrente del LED scende sotto 2 mA.

## tip:heat-it

Seleziona il termistore PTC, poi fai scorrere la **Temperatura** verso l’alto mentre il Circuito è in funzione.

## hint:needs-ptc

Trascina un **termistore PTC** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:ptc-not-in-loop

Il PTC, il resistore e il LED devono formare un unico anello dal filo rosso al filo nero.

## hint:led-glow

La corrente del LED non è ancora giusta.

## hint:led-dim

Il LED è fioco o spento. Controlla che il PTC sia nell’anello e non sia un Filo.

## hint:led-weak

La corrente del LED non è ancora abbastanza bassa.

## hint:ptc-still-cool

La corrente è ancora alta. Seleziona il PTC e alza la **Temperatura** a 100 °C.

## deeper:ptc-fuse

Molti componenti PTC sono fusibili ripristinabili. Troppa corrente li scalda, la loro resistenza balza in alto e la corrente scende a un filo. Quando il guasto sparisce e il componente si raffredda, funziona di nuovo. Il PTC simulato qui sale da 1 kΩ a 25 °C a circa 5 kΩ a 100 °C.
