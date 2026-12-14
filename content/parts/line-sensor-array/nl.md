<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **5-kanaals lijnsensorarray** is een printje met vijf reflecterende sensoren op een rij langs de voorkant, allemaal naar beneden gericht. Elke sensor schijnt infrarood licht op de vloer en meet hoeveel er terugkomt, zodat een robot kan zien waar een donkere lijn onder hem ligt: links, in het midden of rechts.

Elk kanaal heeft twee uitgangen. De analoge uitgang (A1 tot A5) is een spanning die stijgt boven een donker oppervlak en daalt boven een licht oppervlak. De digitale uitgang (D1 tot D5) komt van een comparator: hij gaat hoog boven een donkere lijn en laag boven een lichte vloer, en de kleine led van het kanaal brandt zolang hij een licht oppervlak ziet. De blauwe trimmer stelt de gevoeligheid in: draai hem omhoog en meer oppervlakken tellen als donker. Voed hem met 3,3 V of 5 V; de uitgangen gaan tot aan de voedingsspanning.

Hij wordt gebruikt op lijnvolgende robots: lees de vijf digitale uitgangen om naar de lijn te sturen, of de analoge uitgangen om het midden nauwkeuriger te vinden.
