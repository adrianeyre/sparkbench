## title

Acqua calda al mattino

## summary

Un interruttore orario accende lo scaldabagno di notte, così l'acqua è calda quando ti svegli.

## overview

Molte case scaldano l'acqua in un serbatoio con uno **scaldabagno a immersione**: una grossa resistenza riscaldante immersa nell'acqua.

L'elettricità può costare meno di notte. Così un **interruttore orario** accende lo scaldabagno a notte fonda e lo spegne prima del mattino. Il serbatoio tiene l'acqua calda finché ti serve.

Un interruttore orario è un orologio con dei contatti. Li chiude all'**ora di accensione** e li apre all'**ora di spegnimento**, ogni giorno.

## components

- **Rete elettrica**: 230 V in corrente alternata.
- **Interruttore orario**: acceso a 5 secondi, spento a 25 secondi.
- **Resistenza riscaldante**: 3000 W, come uno scaldabagno. Scalda l'acqua a 80 °C.

## circuit

Premi **Avvia**. L'orologio della simulazione parte da mezzanotte. Qui ogni secondo vale un tempo molto più lungo di una notte vera.

Per i primi 5 secondi l'acqua resta fredda. Poi l'interruttore orario si chiude e l'acqua si scalda. A 25 secondi si apre e l'acqua si raffredda piano.

Seleziona l'interruttore orario e cambia i suoi orari **Accende alle** e **Spegne alle**.

## maths

Lo scaldabagno resta acceso per:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

Uno scaldabagno da 3000 W usa 3 kW. In energia sono 3 kWh per ogni ora di accensione:

$$ E = P × t $$

## deeper:off-peak

Le tariffe notturne fanno pagare meno l'elettricità usata di notte, quando la domanda è bassa. L'interruttore orario si imposta spesso per qualche ora prima dell'alba. Un serbatoio ben isolato perde solo pochi gradi al giorno, quindi l'acqua scaldata alle 4 è ancora calda la sera. Molti serbatoi hanno anche un termostato, che spegne la resistenza quando l'acqua arriva a circa 60 °C.
