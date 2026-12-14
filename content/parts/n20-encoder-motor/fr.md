<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **motoréducteur N20 avec encodeur** est un minuscule moteur à courant continu avec un réducteur et un capteur qui compte de combien il tourne. Un aimant sur le moteur passe devant deux capteurs à effet Hall, donnant des impulsions sur les voies A et B : 3 par tour de moteur, 300 par tour de l'arbre de sortie.

Compter les impulsions dit de combien une roue a tourné, et comparer A et B dit dans quel sens. Le moteur lui-même a besoin d'un pilote comme le TB6612FNG.

On l'utilise pour des roues de robot qui doivent parcourir une distance exacte.
