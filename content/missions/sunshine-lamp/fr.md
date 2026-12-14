## title

Lampe au soleil

## summary

Fais marcher une lampe avec un panneau solaire, et vois ce qui se passe la nuit.

## complete

Tu as fait marcher une lampe au soleil. L'onduleur transforme le courant continu du panneau en courant secteur. La nuit, le panneau ne donne rien, donc une lampe solaire a aussi besoin d'une batterie.

## step:add-inverter

Ajoute un **onduleur**. Relie son entrée continue + et − au + et au − du panneau solaire.

## step:add-lamp

Ajoute une **douille de lampe** sur la phase et le neutre de l'onduleur, et mets sa **Puissance de l’ampoule** à 25 W. Appuie sur **Lancer**. Puis baisse le **Soleil** du panneau à 0.

## tip:add-inverter

Ajoute un onduleur. Son entrée continue + va au + du panneau, et son entrée continue − au − du panneau.

## tip:add-lamp

Ajoute une douille de lampe avec sa phase et son neutre sur la phase et le neutre de l'onduleur.

## hint:no-inverter

Ajoute un onduleur. Son entrée continue + va au + du panneau, et son entrée continue − au − du panneau.

## hint:no-lamp

Ajoute une douille de lampe avec sa phase et son neutre sur la phase et le neutre de l'onduleur.

## hint:never-lit

La lampe ne s'est pas encore allumée. En plein soleil, l'onduleur devrait démarrer. La lampe est-elle sur la sortie de l'onduleur ?

## hint:still-lit

La lampe est encore allumée. Baisse le **Soleil** du panneau solaire à 0.

## deeper:night

Sans soleil, le panneau ne donne aucun courant. L'entrée de l'onduleur passe sous 80 % de 24 V, alors il s'arrête plutôt que de vider sa batterie. Une batterie de secours règle ce problème.
