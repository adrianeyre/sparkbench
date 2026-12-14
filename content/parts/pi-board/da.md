<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **Pi-lignende enkeltkortcomputer** er en lille, men komplet computer, bygget omkring BCM2711-chippen. Her kører den ét Python-program efter en kort opstart.

Den sidder ved siden af fumlebrættet. Dens headerben arbejder ved 3,3 V og bruger BCM-numre, så GPIO 17 er LED(17) i koden. Den har også en USB-port, som du kan forbinde til et andet boards.

Brug den til at køre Python, der styrer LED'er, knapper og motorer med biblioteket gpiozero, og til at tale med et mikrocontrollerboard over USB via seriel.
