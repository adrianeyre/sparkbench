## title

Gira una manopola per regolare la luce

## summary

Un encoder rotativo gira all'infinito con un clic a ogni passo. Una scheda conta i clic e attenua un LED.

## complete

Hai girato la manopola di tre clic e la scheda ha contato 3. Un encoder rotativo manda due segnali a impulsi, CLK e DT. L'ordine in cui cambiano dice alla scheda in che verso hai girato, e ogni clic è un conteggio.

## step:add-encoder

Sulla basetta c'è una scheda **microcontrollore** con un LED giallo. Aggiungi un **encoder rotativo**. Collega i suoi pin CLK, DT e SW ai pin 2, 3 e 4 della scheda. Collega il suo pin **+** al pin 5V della scheda e il suo pin GND al filo nero.

## step:turn-knob

Premi **Avvia** e apri il **Monitor seriale**. Gira la manopola di tre clic. La scheda stampa "Brightness: 3" e il LED brilla di più.

## tip:turn-knob

Premi **Avvia**. Apri il **Monitor seriale**. Gira la manopola di tre clic.

## hint:needs-encoder

Trascina un **encoder rotativo** dal cassetto **Parti** sul **Banco**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:clk-not-on-pin

Il CLK dell'encoder deve essere collegato al pin 2 della scheda.

## hint:dt-not-on-pin

Il DT dell'encoder deve essere collegato al pin 3 della scheda.

## hint:sw-not-on-pin

Lo SW dell'encoder deve essere collegato al pin 4 della scheda.

## hint:vcc-not-on-5v

Il pin + dell'encoder deve essere collegato al pin 5V della scheda.

## hint:gnd-not-to-minus

Il pin GND dell'encoder deve essere collegato al filo nero.

## hint:turn-not-seen

La scheda non ha contato tre clic. Premi **Avvia**, poi seleziona l'encoder e gira la manopola. Controlla i cinque fili.

## deeper:quadrature

L'encoder ha due interruttori dentro che si aprono e si chiudono a un quarto di giro di distanza. Gira in un verso e CLK cambia prima di DT. Gira nell'altro e DT cambia per primo. La scheda deve solo vedere chi è arrivato prima. Questo si chiama **quadratura**. A differenza di un potenziometro, un encoder non ha fine corsa né posizione fissa: riporta solo quanto si è mosso.
