<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pulssensorn** är en liten rund skiva med en grön lysdiod och en ljussensor sida vid sida. Tryck en fingertopp mot den så lyser det gröna ljuset in i huden; vid varje hjärtslag sväller blodet i fingret lite och suger upp mer ljus, så mindre kommer tillbaka till sensorn.

Dess signaltråd (S) ger en analog spänning som ligger på halva matningen när inget är på den, och stiger och sjunker med ungefär en tredjedel av matningen när ett finger ligger där: en snabb stigning vid varje slag, ett långsammare fall och en liten puckel (den dikrota vågen) när hjärtklaffen stängs. Den kopplas med tre ledningar: S, + (3 till 5 V) och −. Läs S med analogRead ungefär 50 gånger i sekunden och räkna topparna för att räkna ut slag per minut.

Den passar för pulsmätare och träningsprojekt. Den är bara till för att lära sig, inte för medicinskt bruk.
