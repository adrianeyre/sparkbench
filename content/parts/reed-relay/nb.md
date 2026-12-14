<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **reed-relé** er en reed-bryter inni en liten spole, i en brikkekapsel med 8 pinner.

Legg 5 V over spolen, fra COIL+ (pinne 1) til COIL− (pinne 8), så trekker magnetfeltet reed-tungene sammen og lukker bryteren mellom pinne 4 og 5. De to sidene holdes adskilt, så det kan bryte en separat krets.

Spolen trenger bare omtrent 10 mA og har en diode inni, så en pinne på en mikrokontroller kan drive det direkte. Kontaktene kan føre opptil 0,5 A.
