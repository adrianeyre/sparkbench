<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **driver per servo PCA9685** ricava 16 uscite PWM da due fili I2C, così un solo microcontrollore può controllare molti servo o regolare la luminosità di molti LED.

Imposti la sua frequenza, 50 Hz per i servo, e poi quando ogni uscita si accende e si spegne in ogni ciclo. I servo sono alimentati dal morsetto V+ da una loro alimentazione, non dal microcontrollore.

Si usa per bracci robotici, robot che camminano e altri progetti con molti servo.
