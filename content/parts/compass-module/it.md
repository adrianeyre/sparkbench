<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Questa **bussola in stile QMC5883L** è un magnetometro a tre assi. Misura il campo magnetico terrestre e, dalle due componenti orizzontali, una scheda può ricavare dove è rivolto il modulo: la sua direzione, da 0° (nord) passando per 90° (est).

Sta su una piccola scheda con un connettore a cinque pin: VCC, GND, SCL, SDA e DRDY. Risponde all'indirizzo I2C 0x0D, ha un proprio regolatore e propri pull-up, quindi funziona a 3,3 V o 5 V, e DRDY diventa alto quando una lettura nuova è pronta. Le schede più vecchie montano l'HMC5883L, che risponde a 0x1E con una mappa dei registri diversa; la maggior parte dei moduli venduti oggi monta il QMC5883L.

Tienila in piano con la freccia X rivolta dove vuoi misurare la direzione. Motori, magneti e acciaio vicini la disturbano. Va bene per la direzione dei robot, bussole digitali e per trovare il nord.
