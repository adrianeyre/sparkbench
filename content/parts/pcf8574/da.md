<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PCF8574** giver et kort otte ekstra pins, **P0** til **P7**, over I2C. Kortet skriver én byte for at sætte alle otte på én gang og læser én byte for at se dem alle.

En pin sat til 0 trækker hårdt mod stel, så den kan optage strømmen fra en LED koblet fra forsyningen. En pin sat til 1 er kun en svag pull-up, så en knap til stel kan trække den lav, og kortet læser den som en indgang. Det er derfor, hver pin starter på 1, og derfor LED'er på den lyser, når pinnen er 0.

**A0**, **A1** og **A2** vælger dens adresse fra 0x20 til 0x27, så otte kan dele en bus. **INT** går lav, når en indgang ændrer sig, indtil kortet læser pinsene. Den kører på 2,5 V til 6 V.

Det er chippen på rygsækken bag de fleste tegn-LCD'er og bruges til ekstra knapper, LED'er og tastaturer.
