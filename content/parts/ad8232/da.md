<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AD8232-hjertemonitoren** er et lille rødt print, der måler hjertets elektriske signal, et EKG (elektrokardiogram). Tre klæbepuder på huden, forbundet til dets 3,5 mm-stik, opfanger nogle få tusindedele af en volt; AD8232-chippen forstærker og filtrerer dem til en kurve på dets OUTPUT-ben.

Kurven viser formen på hvert slag: en lille P-bølge, den høje, spidse R-top og en rund T-bølge. Læs OUTPUT med analogRead et par hundrede gange i sekundet, eller se den i Serial Plotter. LO+ og LO− går høje, når en pude falder af, så et program kan skelne en løs pude fra en flad linje. Trækkes SDN lav, går den i dvale. Den kører på 3,3 V.

Den er kun til at lære med, ikke til medicinsk brug.
