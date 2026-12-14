<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **relé** er en bryter drevet av en elektromagnet. Dette har en 12 V spole: når omtrent 12 V ligger over spolen, trekker den en metallarm over og bryteren skifter.

Det er en liten boks med to spolepinner og tre bryterpinner: COM (felles), NO (normalt åpen) og NC (normalt lukket). COM er koblet til NC når spolen er av og til NO når den er på. Spolen trenger mer strøm enn en brikkepinne kan gi, så driv den gjennom en transistor, med en diode over spolen for å fange toppen når den slår seg av.

Bruk det til å la en 12 V-krets bryte en annen, adskilt og større belastning.
