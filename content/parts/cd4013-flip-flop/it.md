<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **CD4013** contiene due flip-flop D. Ognuno ricorda un bit.

Quando CLK passa da basso ad alto, Q copia D. In ogni altro momento Q mantiene il suo valore. Q̄ è sempre l'opposto di Q.

SET e RST agiscono subito, senza il clock. Un livello alto su SET rende Q alto, e un livello alto su RST lo rende basso. Tienili al − quando non li usi.

Collega Q̄ a D e ogni impulso di clock fa cambiare Q. Così il clock viene diviso per 2, oppure ottieni un interruttore a pressione che si accende e si spegne. È un chip CMOS che funziona da 3 V a 15 V.
