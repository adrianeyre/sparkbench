<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **BNO055** è un sensore di orientamento assoluto. Come altri sensori a nove assi ha un accelerometro, un giroscopio e una bussola, ma ha anche un piccolo processore che unisce le loro letture. Così dà subito la direzione, il rollio e il beccheggio, in gradi, senza calcoli sulla scheda.

La scheda ha nove pin: VIN, GND, SDA, SCL, RST, INT, ADR, PS0 e PS1. Il suo regolatore le permette di funzionare da 3 V a 5 V. Risponde all'indirizzo I2C 0x28, o 0x29 con ADR alto. Ci mette circa due terzi di secondo ad avviarsi; tenere RST basso lo resetta.

Va bene per robot che devono sapere da che parte sono girati, stabilizzatori per videocamere e tracciatori di movimento. Su un robot nell'Arena legge la vera posizione del robot.
