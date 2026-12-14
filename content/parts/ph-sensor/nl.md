<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **pH-sonde met printje** meet hoe zuur of basisch water is. De sonde is een glazen elektrode aan een kabel naar een BNC-aansluiting; het printje maakt van zijn piepkleine spanning een spanning die een board op PO kan lezen: ongeveer 2,5 V bij pH 7 (neutraal), 0,18 V meer voor elke pH-eenheid zuurder en 0,18 V minder voor elke eenheid basischer, op een voeding van 5 V.

Zijn zes pinnen zijn TO, DO, PO, G, G en V+. Sluit V+ aan op 5 V, een G op aarde en PO op een analoge pin; reken de pH uit als 7 + (2,5 − volt) ÷ 0,18. TO geeft een spanning van een thermistor die stijgt als het water warmer wordt, en DO wordt hoog zodra de pH de grens bereikt die je met de instelpotmeter van het printje instelt (de instelling **pH-grens**).

Stel de **pH** (0–14) en de **Temperatuur** van het water in terwijl de simulatie draait. Echte sondes moeten gekalibreerd worden in bufferoplossingen; hier is de lijn precies.
