## title

Choisir une puce mélodie

## summary

Une puce mélodie mémorise un air et le joue toute seule. L’UM66 joue Jingle Bells, et l’UM3481 joue l’Ode à la joie.

## complete

Ta puce joue son air. Elle mémorise la chanson à l’intérieur et envoie chaque note au piézo sous forme de signal rapide de marche et d’arrêt. Les deux puces n’ont besoin que de trois pattes, donc elles tiennent dans une carte musicale. Elles fonctionnent sous 3 V: plus d’environ 4,5 V les abîmerait.

## step:add-chip

La pile donne 3 V, comme une pile bouton dans une carte. Ajoute une **puce mélodie**. Le **Circuit mélodie (UM3481)** joue l’Ode à la joie. Le **Circuit mélodie (UM66)** convient aussi. Sa patte VDD va à + et sa patte VSS va à −.

## step:add-piezo

Ajoute un **disque piézo** de la patte OUT de la puce au rail −. Appuie sur **Lancer** et active le son.

## hint:needs-chip

Fais glisser un **circuit mélodie** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:chip-power

La patte VDD de la puce doit aller au rail +.

## hint:chip-ground

La patte VSS de la puce doit aller au rail −.

## hint:needs-piezo

Fais glisser un **disque piézo** du tiroir **Composants**.

## hint:piezo-not-on-out

La patte + du piézo doit partager une colonne avec la patte OUT de la puce.

## hint:keep-running

Laisse le circuit tourner un peu plus longtemps.

## hint:no-sound

Le piézo ne reçoit aucun signal. Vérifie les pattes de la puce et la patte + du piézo.

## hint:stuck-on

La tension du piézo ne baisse jamais. Vérifie que sa patte − va au rail −.

## deeper:same-chip-new-tune

Les deux puces sont la même conception avec un air différent gravé dedans. L’UM3481 joue un peu plus vite, à environ 180 battements par minute. Chacune consomme environ 0,1 mA, donc une pile bouton peut les faire tourner pendant des jours.
