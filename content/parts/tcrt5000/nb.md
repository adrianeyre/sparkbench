<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **reflekterende sensor** har en infrarød LED og en fototransistor side om side i én svart blokk, begge vendt samme vei. Lyset fra LED-en når transistoren bare ved å sprette av noe foran den. En hvit overflate noen millimeter unna sender tilbake mye lys; en svart, eller en langt unna, sender tilbake veldig lite.

Den har fire ben: anoden (A) og katoden (K) til LED-en, og kollektoren (C) og emitteren (E) til transistoren. Den har ingen egne motstander. Sett en motstand i serie med LED-en (omtrent 220 Ω på 5 V), og en pull-up-motstand fra forsyningen til kollektoren. Spenningen på kollektoren er da lav over en hvit overflate og høy over en svart. Den virker best omtrent 2 til 3 mm fra overflaten.

Den er sensoren inni de fleste linjefølgermoduler, og brukes til å følge en linje, telle merker på et hjul og oppdage papir i en skriver.
