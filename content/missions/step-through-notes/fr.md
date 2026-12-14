## title

Parcourir des notes pas à pas

## summary

Un séquenceur pas à pas joue la suivante de huit notes à chaque tic d’une horloge. Un 555 lent fait les tics.

## complete

Le séquenceur joue une nouvelle note à chaque tic. Chaque front montant sur CLK le fait avancer d’un pas, et après huit il recommence. Le 555 règle la vitesse : une horloge plus lente joue un air plus lent. Change le **Motif** pour entendre une ligne de basse.

## step:add-sequencer

Une horloge 555 est prête et fait tic environ quatre fois par seconde. Ajoute un **séquenceur pas à pas**. Sa patte VCC va au fil rouge et sa patte GND au fil noir. Sa patte CLK va à la sortie du 555, broche 3.

## step:run-it

Appuie sur **Lancer**. Chaque tic joue la note suivante. Puis sélectionne le séquenceur et règle le **Motif** sur Ligne de basse.

## tip:run-it

Appuie sur **Lancer**, puis sélectionne le séquenceur et règle le **Motif** sur Ligne de basse.

## hint:needs-sequencer

Fais glisser un **séquenceur pas à pas** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:sequencer-power

La patte VCC du séquenceur doit partager une colonne avec le fil rouge.

## hint:sequencer-ground

La patte GND du séquenceur doit partager une colonne avec le fil noir.

## hint:clock-not-on-output

La patte CLK doit partager une colonne avec la sortie du 555, broche 3.

## hint:needs-bassline

Sélectionne le séquenceur et règle le **Motif** sur Ligne de basse.

## hint:keep-running

Laisse le Circuit tourner encore un peu.

## hint:no-sound

L’horloge ne passe jamais à l’état haut. Vérifie que la patte CLK du séquenceur est sur la broche 3.

## hint:stuck-on

L’horloge ne passe jamais à l’état bas. Laisse le Circuit tourner encore un peu.

## deeper:tempo-from-the-clock

L’horloge 555 tourne à environ

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Donc le séquenceur joue environ quatre notes par seconde. Utilise un condensateur plus petit pour un air plus rapide.
