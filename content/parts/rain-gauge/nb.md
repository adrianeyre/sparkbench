<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **vippebøtte-regnmåler** måler nedbør. En trakt drypper regn ned i en liten vippe med en bøtte på hver side. Når den ene er fylt med 0,2794 mm regn, vipper den, tømmes og fører den andre inn under trakten, og en magnet på den lukker en reed-bryter et øyeblikk.

Den har to ledninger, A og B: de to endene av bryteren. Koble den ene til en pinne på kortet satt som INPUT_PULLUP og den andre til GND, og tell hver korte LOW-puls, helst med et avbrudd (interrupt): nedbør i mm = vipp × 0,2794.

Still inn **Nedbør** i mm/t under en kjøring; kraftig regn er 10 mm/t eller mer.
