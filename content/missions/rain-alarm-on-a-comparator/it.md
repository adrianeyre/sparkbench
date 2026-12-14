## title

Allarme pioggia con un comparatore

## summary

Un comparatore osserva un sensore di pioggia e accende un LED quando il sensore si bagna. Due chip possono fare questo lavoro.

## complete

Il tuo allarme pioggia funziona. Il comparatore si limita a chiedere quale ingresso è più alto. Quando il sensore bagnato alza l’ingresso − sopra il riferimento di 4,5 V, l’uscita viene tirata in basso e il LED si accende. Un LM393 o un LM2903 potrebbe fare questo lavoro.

## step:add-comparator

Un riferimento da 4,5 V e un sensore di pioggia sono pronti. Aggiungi un **doppio comparatore**. Un **LM393** è un buon inizio. Va bene anche un **LM2903**. Il suo pin di alimentazione (**vcc**) va al filo rosso e il suo pin **gnd** al filo nero. Il suo ingresso + va vicino al riferimento. Il suo ingresso − va vicino al sensore di pioggia.

## step:add-led

Aggiungi un **LED** dal resistore da 1 kΩ all’uscita del comparatore. Il suo piedino lungo guarda verso il resistore. Premi **Avvia**. È asciutto, quindi il LED è spento. Seleziona il sensore di pioggia e fai scorrere **Umidità** fino a 80.

## hint:needs-comparator

Trascina un doppio comparatore dal cassetto **Parti**. Un LM393 è una buona scelta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:no-power

Il pin **vcc** del comparatore deve condividere una colonna con il filo rosso. Il suo pin **gnd** va al filo nero.

## hint:minus-not-on-sensor

L’ingresso − del comparatore deve condividere una colonna con il piedino inferiore del sensore di pioggia, dove va il resistore da 10 kΩ.

## hint:reference-wrong

L’ingresso + dovrebbe stare a circa 4,5 V. Controlla che condivida una colonna con i due resistori da 10 kΩ che formano il riferimento.

## hint:led-not-to-output

Il resistore e il LED devono formare una catena dal filo rosso all’uscita del comparatore, con il piedino corto del LED sull’uscita.

## hint:led-current

Il LED non fa ancora quello che dovrebbe.

## hint:still-dry

Il LED è spento. Bagna il sensore: selezionalo e alza **Umidità** mentre il Circuito è in funzione.

## deeper:open-collector

Questi comparatori hanno un’uscita a collettore aperto. Può solo tirare in basso. Quando − è più alto di +, collega l’uscita a 0 V e il LED si accende. Altrimenti lascia andare e il LED non ha un percorso. Asciutto, il sensore è di circa 40 kΩ e − sta vicino a 1,8 V. All’80 % di umidità scende a circa 4 kΩ e − sale a circa 6,4 V.
