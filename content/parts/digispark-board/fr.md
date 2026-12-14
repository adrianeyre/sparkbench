<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type Digispark** est une minuscule carte construite autour de l'ATtiny85, une puce à huit broches. Elle n'a pas de prise USB : le bout de la carte a la forme d'une fiche USB, donc elle se branche directement dans un ordinateur.

Elle a six broches, de P0 à P5, et pas de port série. À la place, la bibliothèque DigiKeyboard en fait un **clavier USB** : un programme peut taper du texte et appuyer sur des touches de l'ordinateur. DigiKeyboard.delay attend tout en gardant l'USB actif.

P3 et P4 transportent les signaux USB ; P3 a une résistance de rappel de 1,5 kΩ, donc elle lit HIGH quand rien n'est branché. Sa LED est sur P1. Alimente-la par l'USB, ou avec 7–16 V sur VIN.
