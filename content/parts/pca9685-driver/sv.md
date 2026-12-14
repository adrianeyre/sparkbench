<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Servodrivaren PCA9685** gör 16 PWM-utgångar från två I2C-ledningar, så att en mikrokontroller kan styra många servon eller dimra många LED.

Du ställer in dess frekvens, 50 Hz för servon, och sedan när varje utgång slår på och av i varje cykel. Servona matas från V+-plinten av en egen matning, inte från mikrokontrollern.

Den används för robotarmar, gående robotar och andra projekt med många servon.
