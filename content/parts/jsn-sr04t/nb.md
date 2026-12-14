<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**JSN-SR04T** er en vanntett ultralyd-avstandssensor. En forseglet transduser på en kabel på 2,5 m sender ut et lydstøt og lytter etter ekkoet med den samme transduseren; et styrekort tar tiden. Den bruker de samme pinnene som HC-SR04: en puls på 10 µs på **Trig** starter en måling, og **Echo** holder seg høy mens lyden går fram og tilbake.

Styrekortet har fire pinner: 5V, Trig, Echo og GND, og går på 3 V til 5,5 V. Den måler fra omtrent **25 cm til 4,5 m**. Nærmere enn 25 cm ringer transduseren fortsatt etter sitt eget lydstøt, så den kan ikke høre ekkoet: dette er den blinde sonen.

Den passer til nivå i vanntanker, parkeringssensorer på biler og utendørsroboter. På en robot i Arena måler den den virkelige avstanden framover.
