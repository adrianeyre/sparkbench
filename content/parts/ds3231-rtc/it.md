<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **DS3231** è un orologio in tempo reale preciso. Come il DS1307, tiene data e ora e le comunica a una scheda via I2C all'indirizzo 0x68, e una pila a bottone CR2032 lo fa continuare a contare quando manca l'alimentazione. Il suo cristallo è dentro il chip e viene mantenuto accurato al variare della temperatura, quindi sbaglia solo di circa un minuto all'anno.

Ha anche un termometro, letto in quarti di grado, e due sveglie. Quando arriva l'ora di una sveglia, il suo pin INT/SQW va LOW finché il Programma non lo azzera, e questo può svegliare una scheda o far suonare un cicalino. Impostato nell'altro modo, lo stesso pin dà invece un'onda quadra. Il pin 32K dà un costante 32,768 kHz.

Funziona a 3,3 V o 5 V. Senza la sua pila dimentica l'ora a ogni interruzione e lo dice: `lostPower()` è vero finché un Programma non reimposta l'ora.

Va bene per orologi precisi, sveglie e registratori che marcano ogni lettura con l'ora.
