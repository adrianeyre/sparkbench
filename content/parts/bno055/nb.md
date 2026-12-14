<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BNO055** er en sensor for absolutt retning. Som andre niakse-sensorer har den et akselerometer, et gyroskop og et kompass, men den har også en liten prosessor som slår sammen målingene. Så den gir kursen, rullingen og stampingen med en gang, i grader, uten matte på kortet.

Kortet har ni pinner: VIN, GND, SDA, SCL, RST, INT, ADR, PS0 og PS1. Regulatoren lar det gå på 3 V til 5 V. Det svarer på I2C-adresse 0x28, eller 0x29 med ADR høy. Det tar omtrent to tredjedels sekund å starte; holder du RST lav, nullstilles det.

Den passer til roboter som må vite hvilken vei de peker, kamerastabilisatorer og bevegelsessporere. På en robot i Arena leser den robotens virkelige stilling.
