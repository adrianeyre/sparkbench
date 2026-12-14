<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**MPU9250** è un sensore di movimento a nove assi: un accelerometro a tre assi (inclinazione e scosse), un giroscopio a tre assi (quanto velocemente gira) e una bussola a tre assi (un AK8963 dentro lo stesso contenitore), tutto in un solo chip.

La scheda GY-9250 ha dieci pin: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS e FSYNC. Il suo regolatore la fa funzionare da 3 V a 5 V. Risponde all'indirizzo I2C 0x68, o 0x69 con AD0 alto. La bussola risponde a 0x0C quando la scheda attiva il bypass del chip, come fanno le librerie. NCS è tenuto alto per l'I2C.

Va bene per droni, robot in equilibrio e bussole che funzionano anche quando sono inclinate. Su un robot nell'Arena sente la vera inclinazione, rotazione e direzione del robot.
