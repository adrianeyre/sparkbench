<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **ESC** (contrôleur de vitesse électronique) pilote un moteur sans balais à partir d'une batterie.

Il reçoit des impulsions de servo, alors utilise la bibliothèque Servo. Une impulsion de 1 ms veut dire arrêt, et 2 ms pleine vitesse.

À la mise sous tension, il joue trois notes montantes. Puis il attend une impulsion d'arrêt avant d'accepter de tourner. On appelle cela l'armement. S'il voit d'abord la pleine vitesse, il bipe et reste éteint.

Son fil 5V est un BEC : une alimentation de 5 V qui peut alimenter ta carte.
