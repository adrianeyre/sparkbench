<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **monitor cardiaco AD8232** è una piccola scheda rossa che misura il segnale elettrico del cuore, un ECG (elettrocardiogramma). Tre cuscinetti adesivi sulla pelle, uniti alla sua presa da 3,5 mm, raccolgono pochi millesimi di volt; il chip AD8232 li amplifica e li filtra trasformandoli in una traccia sul suo pin OUTPUT.

La traccia mostra la forma di ogni battito: una piccola onda P, il picco R alto e appuntito e un'onda T arrotondata. Leggi OUTPUT con analogRead qualche centinaio di volte al secondo, oppure guardala nel Serial Plotter. LO+ e LO− vanno a livello alto quando un cuscinetto si stacca, così un programma può distinguere un cuscinetto staccato da una linea piatta. Portare SDN a livello basso lo mette a dormire. Funziona a 3,3 V.

Serve solo per imparare, non per uso medico.
