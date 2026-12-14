<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **refleksionssensor** har en infrarød LED og en fototransistor side om side i én sort blok, begge med blikket i samme retning. LED'ens lys når kun transistoren ved at blive kastet tilbage fra noget foran den. En hvid flade få millimeter væk sender meget lys tilbage; en sort, eller en langt væk, sender meget lidt tilbage.

Den har fire ben: LED'ens anode (A) og katode (K) og transistorens kollektor (C) og emitter (E). Den har ingen modstande selv. Sæt en modstand i serie med LED'en (ca. 220 Ω ved 5 V) og en pull-up-modstand fra forsyningen til kollektoren. Kollektorens spænding er så lav over en hvid flade og høj over en sort. Den virker bedst ca. 2 til 3 mm fra fladen.

Den er sensoren i de fleste linjefølgemoduler og bruges til at følge en linje, tælle mærker på et hjul og opdage papir i en printer.
