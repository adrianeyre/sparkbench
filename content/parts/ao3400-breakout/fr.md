<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**AO3400** est un minuscule MOSFET canal N. Il est si petit qu'il est monté sur une petite carte d'adaptation, pour que tu puisses le brancher comme un composant plus gros. Les broches de son connecteur sont la grille, la source et le drain.

Il conduit à fond avec seulement 2,5 V sur la grille. Il va donc très bien avec les cartes en 3,3 V comme un ESP32 ou un Pico. Il peut commuter quelques ampères.

Relie la source à la masse et mets la charge entre le drain et le +. Ajoute une résistance de 10 kΩ entre la grille et la source.

Garde la grille sous 12 V, sinon la fine grille à l'intérieur cassera.
