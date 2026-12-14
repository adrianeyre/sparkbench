<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **sensore di torbidità** dice quanto è torbida l'acqua. Dentro la sua sonda trasparente un LED a infrarossi illumina, attraverso uno spazio, un fototransistor: fango e particelle nell'acqua bloccano la luce, quindi ne passa di meno.

I suoi tre pin sono OUT, VCC (5 V) e GND. OUT è circa 4,2 V nell'acqua limpida (0 NTU) e scende a circa 2,6 V a 3000 NTU, seguendo la curva NTU = −1120,4 V² + 5742,3 V − 4352,9. Collega OUT a un pin analogico. Con un'alimentazione più bassa le tensioni scendono di pari passo.

Imposta la **Torbidità dell'acqua** in NTU durante un'esecuzione: l'acqua di risciacquo della lavastoviglie e gli stagni fangosi danno da centinaia a migliaia.
