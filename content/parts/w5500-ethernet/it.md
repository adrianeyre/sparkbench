<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo W5500** dà a una scheda l'**Ethernet** via cavo. Il chip W5500 fa da solo il difficile lavoro di rete; la scheda parla con lui via **SPI** (SCK, MOSI, MISO e la selezione del chip **SCS**), quindi ogni modulo sul bus ha bisogno del suo pin CS. Qui il suo cavo lo collega alla **rete finta**, dove un programma può chiedere un indirizzo e inviare richieste web che non escono mai dal tuo browser.

Il chip funziona a **3,3 V**: alimentalo dal pin **3.3V**, oppure da **5V**, che il suo regolatore abbassa. Non mettere mai 5 V sul pin 3.3V. I suoi pin di segnale accettano senza problemi una scheda a 5 V. Assorbe circa 100 mA, più di molti componenti.

Usa lo stimolo **Cavo Ethernet collegato** per staccare il cavo: il collegamento cade e le richieste falliscono. Va bene per stazioni meteo, registratori di dati e controller domestici collegati a un router.
