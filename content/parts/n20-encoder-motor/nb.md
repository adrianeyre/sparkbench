<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**N20 girmotor med enkoder** er en bitteliten likestrømsmotor med girkasse og en sensor som teller hvor langt den dreier. En magnet på motoren passerer to Hall-sensorer og gir pulser på kanal A og B: 3 for hver omdreining av motoren, 300 for hver omdreining av utgangsakselen.

Å telle pulsene forteller hvor langt et hjul har dreid, og å sammenligne A med B forteller hvilken vei. Selve motoren trenger en driver som TB6612FNG.

Den brukes til robothjul som skal kjøre en nøyaktig avstand.
