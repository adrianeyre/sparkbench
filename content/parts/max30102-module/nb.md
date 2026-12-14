<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX30102** sender rødt og infrarødt lys inn i en fingertupp og måler hvor mye som kommer tilbake. Hvert hjerteslag presser litt mer blod inn i fingeren, som suger opp litt mer lys, så avlesningen synker i takt med pulsen din.

Den snakker med et kort over I2C på adresse 0x57 og holder avlesningene i en kø på 32 prøver. Et program finner hjerteslaget i de infrarøde avlesningene og sammenligner rødt med infrarødt for å anslå SpO₂, hvor mye oksygen blodet bærer.

Den brukes i pulsoksymetre, pulsmålere og treningsduppeditter. En simulert finger erstatter aldri et ekte medisinsk apparat.
