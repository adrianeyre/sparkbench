<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **turbiditetssensor** forteller hvor grumsete vannet er. Inni den gjennomsiktige proben lyser en infrarød LED over en åpning mot en fototransistor: gjørme og partikler i vannet stenger lyset, så mindre kommer over.

De tre pinnene er OUT, VCC (5 V) og GND. OUT er omtrent 4,2 V i klart vann (0 NTU) og faller til omtrent 2,6 V ved 3000 NTU, langs kurven NTU = −1120,4 V² + 5742,3 V − 4352,9. Koble OUT til en analog pinne. Med lavere forsyning blir spenningene lavere i samme forhold.

Still inn **Vannets turbiditet** i NTU under en kjøring: skyllevann fra oppvaskmaskinen og gjørmete dammer gir hundrevis til tusenvis.
