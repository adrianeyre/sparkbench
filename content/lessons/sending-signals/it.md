## title

Inviare segnali

## summary

Una scheda invia un messaggio con lampi di luce a infrarossi, e un’altra lo legge.

## overview

Un telecomando della TV non ha un filo fino al televisore. Invia il suo messaggio come lampi di **luce a infrarossi**. Tu non la vedi, ma il televisore sì.

I lampi non sono a caso. Formano uno schema di pause brevi e lunghe. È un codice. Il trasmettitore crea il codice e il ricevitore lo rilegge. Entrambi devono essere d’accordo sul codice. I telecomandi spesso ne usano uno chiamato **NEC**.

Il ricevitore è una piccola parte con un sensore e un chip in uno. Ignora la luce costante e ascolta lo schema. Manda il risultato pulito a un pin di una scheda.

## components

- **Batteria**: 9 V, per entrambe le schede.
- **Scheda trasmittente**: un microcontrollore con un Programma. Invia i tasti 1, 2 e 3, uno al secondo.
- **Resistore**: 220 Ω, per tenere al sicuro il LED a infrarossi.
- **LED a infrarossi**: invia i lampi.
- **Ricevitore IR**: legge i lampi.
- **Scheda ricevente**: un secondo microcontrollore. Il suo Programma legge ogni messaggio e inverte il LED.
- **LED e resistore**: giallo, con 330 Ω.

## circuit

Premi **Avvia** e apri il **Monitor seriale** della scheda ricevente. Una volta al secondo mostra un nuovo tasto: 12, 24 e 94.

Ogni volta il LED giallo si inverte. Nessun Filo collega i segnali delle due schede. Il messaggio attraversa il vuoto come luce.

Seleziona ogni scheda per leggere il suo Programma. Metti il LED a infrarossi al contrario e non passa niente.

## maths

Il LED a infrarossi ha circa 1,2 V ai suoi capi. Il resistore prende il resto del pin da 5 V:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

Il codice viene inviato a circa 38 000 lampi al secondo. È la **portante**. Il ricevitore ascolta solo quella frequenza. Quindi una lampada o il sole non lo ingannano.

Un messaggio NEC ha 32 bit. Ogni bit dura circa da 1,1 a 2,2 ms. Quindi un messaggio dura circa {{ 32 * 0.00169 : s }}.

## deeper:other-ways

La luce è solo un modo di inviare un segnale. Due schede possono anche parlarsi con dei fili. Si chiama **seriale**, con un filo per ogni direzione. La radio lo fa senza fili e senza visuale libera. Tutti fanno lo stesso lavoro. Un trasmettitore trasforma un messaggio in uno schema, e un ricevitore trasforma lo schema di nuovo in messaggio.
