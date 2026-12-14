<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **hartslagsensor** is een klein rond schijfje met een groene led en een lichtsensor naast elkaar. Druk er een vingertop op en het groene licht schijnt in de huid; bij elke hartslag zwelt het bloed in de vinger een beetje op en slorpt het meer licht op, dus er komt minder terug bij de sensor.

Zijn signaaldraad (S) geeft een analoge spanning die op de helft van de voeding staat als er niets op ligt, en die ongeveer een derde van de voeding op en neer gaat zodra er een vinger op ligt: een snelle stijging bij elke slag, een tragere daling en een klein bultje (de dicrote inkeping) als de hartklep dichtgaat. Hij wordt aangesloten met drie draden: S, + (3 tot 5 V) en −. Lees S ongeveer 50 keer per seconde met analogRead en tel de pieken om de slagen per minuut uit te rekenen.

Hij past bij hartslagmeters en fitnessprojecten. Hij is alleen om van te leren, niet voor medisch gebruik.
