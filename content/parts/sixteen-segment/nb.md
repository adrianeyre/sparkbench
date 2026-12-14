<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **16-segmentskjerm** viser ett tegn med seksten stavformede LED-er og en prikk. I tillegg til omrisset av et 7-segmentsiffer (med stavene øverst, nederst og i midten delt i to) har den seks streker inni: tre som går opp fra midten og tre som går ned.

Med dem kan den tegne bokstaver i tillegg til tall, som bokstavene på et gammeldags skilt.

På denne versjonen med felles katode er alle LED-katodene koblet til COM-pinnen. Koble COM til 0 V og sett hver segmentpinne høy gjennom sin egen motstand. Flere av disse kan multiplekses, ett tegn om gangen, som en 4-sifret skjerm.

Den brukes til å vise bokstaver og korte ord.
