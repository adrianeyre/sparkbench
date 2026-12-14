<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **alimentatore ad alta tensione per nixie** è un piccolo convertitore boost. Prende da 9 a 16 V da un'alimentazione normale e li trasforma in circa **170 V** in continua, che servono ai tubi nixie per accendersi. Un piccolo trimmer regola l'uscita tra 140 e 200 V.

Collega VIN e GND alla tua alimentazione da 12 V, e HV alla resistenza dell'anodo del tubo. L'ingresso assorbe più corrente di quella che dà l'uscita, perché il convertitore alza la tensione: la potenza che entra è la potenza che esce, più un po' persa in calore.

Può dare solo pochi milliampere, ma bastano per una fila di tubi.

**Sicurezza:** 170 V possono dare una scossa dolorosa e pericolosa, e il suo condensatore resta carico per un po' dopo che spegni. Nella vita reale non toccare mai il pin HV quando è alimentato.

Si usa per alimentare i tubi nixie.
