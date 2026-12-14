<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **IR-Fototransistor** ist ein Transistor, der durch Licht statt durch einen Basisdraht geschaltet wird. Infrarotlicht, das auf ihn fällt, lässt Strom von seinem Kollektor zum Emitter fließen: je mehr Licht, desto mehr Strom, bis er ganz durchgeschaltet ist. Seine dunkle Linse blockt das meiste normale Licht, er sieht also hauptsächlich Infrarot.

Er sieht aus wie eine 5-mm-LED mit zwei Anschlüssen. Der kürzere Anschluss, auf der Seite mit der Abflachung, ist der Kollektor (C), der längere der Emitter (E). Lege einen Widerstand von der Versorgung an den Kollektor und den Emitter an Masse: Die Spannung am Kollektor sinkt dann, wenn das Licht zunimmt. Lies sie an einem analogen Pin oder lass sie einen digitalen Pin schalten.

Er erfasst den Strahl einer IR-LED: in Lichtschranken, Zählern, Fernbedienungsempfängern und Linien-Sensoren.
