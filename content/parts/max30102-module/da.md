<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX30102** sender rødt og infrarødt lys ind i en fingerspids og måler, hvor meget der kommer tilbage. Hvert hjerteslag presser lidt mere blod ind i fingeren, som suger lidt mere lys til sig, så aflæsningen dypper i takt med din puls.

Den taler med et board over I2C på adresse 0x57 og gemmer sine målinger i en kø på 32 prøver. Et program finder hjerteslaget i de infrarøde målinger og sammenligner rødt med infrarødt for at skønne SpO₂, hvor meget ilt blodet bærer.

Den bruges i pulsoximetre, pulsmålere og fitnessdimser. En simuleret finger erstatter aldrig et rigtigt medicinsk apparat.
