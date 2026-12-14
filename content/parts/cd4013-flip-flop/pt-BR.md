<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **CD4013** tem dois flip-flops D. Cada um lembra um bit.

Quando CLK vai de nível baixo para alto, Q copia D. No resto do tempo, Q mantém seu valor. Q̄ é sempre o contrário de Q.

SET e RST agem na hora, sem o clock. Nível alto em SET deixa Q em nível alto, e nível alto em RST o deixa em nível baixo. Mantenha-os no − quando não forem usados.

Ligue Q̄ a D e cada pulso de clock inverte Q. Isso divide o clock por 2, ou faz uma chave de aperta-liga, aperta-desliga. É um chip CMOS que funciona de 3 V a 15 V.
