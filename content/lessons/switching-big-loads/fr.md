## title

Commuter de grosses charges

## summary

Un petit signal actionne un relais, et le relais commute une charge séparée.

## overview

Une broche ou un bouton ne peut donner qu'un peu de courant. Une lampe, un moteur ou un radiateur en demande bien plus. On utilise donc un **interrupteur qu'un autre circuit commande**.

Il y a deux grandes façons de faire.

- Un **transistor** n'a aucune pièce mobile. Il est rapide et petit. Mais il laisse passer le courant dans un seul sens, et il a une petite chute de tension.
- Un **relais** est une bobine qui tire un contact métallique. Il a un vrai interrupteur à l'intérieur. Il garde la charge à part du signal. Il est plus lent, et il fait clic.

Ici, un transistor commute la bobine du relais. Les contacts du relais commutent ensuite les lumières. On voit les deux idées travailler ensemble.

## components

- **Alimentation CC** : 5 V.
- **Bouton-poussoir** : le petit signal.
- **Résistance de base** : 4,7 kΩ.
- **Transistor NPN** : commute la bobine du relais.
- **Relais** : la bobine tire un contact. COM est le contact du milieu. NC est fermé au repos. NO se ferme quand la bobine est alimentée.
- **Diode de roue libre** : aux bornes de la bobine, pour absorber le pic.
- **Deux LED** : rouge sur NC et verte sur NO. Chacune a une résistance de 330 Ω.

## circuit

Appuie sur **Lancer**. Le relais est au repos, donc la lumière rouge est allumée.

Maintiens le bouton. Le transistor se met à conduire, la bobine reçoit du courant et le contact bascule. Le rouge s'éteint et le vert s'allume.

Relâche. Le relais retombe et le rouge revient. Tu verras peut-être la diode absorber le pic.

## maths

Le bouton n'a qu'à porter le courant de base :

$$ I_B = (V − 0.7) / R_B $$

Cela fait environ {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. La bobine en prend bien plus, environ 70 mA. Le transistor comble l'écart.

Les contacts du relais peuvent porter jusqu'à 10 A. Une petite pression commute donc une charge bien plus grosse que ce que le bouton pourrait supporter. Le circuit de la charge a aussi son propre chemin, à part de la bobine.

## deeper:thyristor

Un **thyristor** est un interrupteur qui se verrouille. Une petite impulsion l'allume, et il reste allumé jusqu'à ce que le courant s'arrête. On l'utilise pour de grosses charges, comme les variateurs de lumière sur le secteur. Ce simulateur n'a pas encore de thyristor, donc ici un relais ou un transistor fait le travail.
