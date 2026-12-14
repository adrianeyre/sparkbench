<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **DAC0808** est un convertisseur numérique-analogique (CNA) 8 bits. Il lit un nombre de 0 à 255 sur ses broches A1 à A8, où A1 est le bit de poids fort. Sa broche IOUT absorbe alors autant de 256es du courant de référence. Le courant de référence est celui qui entre dans VREF(+) à travers une résistance, par exemple 10 kΩ depuis 5 V pour 0,5 mA.

C'est une puce à 16 broches. VCC reçoit +5 V, et **VEE** a besoin d'une alimentation négative, comme −9 V. Cela permet à IOUT de fonctionner à 0 V. IOUT donne un courant, pas une tension, donc il alimente en général l'entrée − d'un ampli op. Une résistance entre la sortie de l'ampli op et cette entrée transforme le courant en tension : 0,5 mA dans 5 kΩ donne 2,5 V.

Une carte peut écrire un nombre sur ses huit broches et obtenir une tension stable en sortie. Change le nombre rapidement et il fabrique des rampes, des triangles et des sinusoïdes.
