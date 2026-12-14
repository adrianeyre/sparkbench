<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AD8232-hjertemonitoren** er et lite rødt kort som måler hjertets elektriske signal, et EKG (elektrokardiogram). Tre klistrelapper på huden, koblet til 3,5 mm-kontakten, fanger opp noen få tusendeler av en volt; AD8232-brikken forsterker og filtrerer dem til en kurve på OUTPUT-pinnen.

Kurven viser formen på hvert slag: en liten P-bølge, den høye, spisse R-toppen og en avrundet T-bølge. Les OUTPUT med analogRead noen hundre ganger i sekundet, eller se på den i Serial Plotter. LO+ og LO− går høy når en lapp løsner, så et program kan skille en løs lapp fra en flat linje. Setter du SDN lav, sover den. Den går på 3,3 V.

Den er bare til læring, ikke til medisinsk bruk.
