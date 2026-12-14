## title

Protéger un lave-linge avec un interrupteur différentiel

## summary

Câble un interrupteur différentiel devant un lave-linge, pour qu’une fuite vers la terre l’éteigne.

## complete

Tout le courant du lave-linge sort par la phase de l’interrupteur différentiel et revient par son neutre. Si une partie fuyait vers la terre, l’interrupteur différentiel le remarquerait et déclencherait. Ne travaille jamais sur le vrai secteur : ceci est une simulation.

## step:wire-the-rcd-in

Ajoute un **Interrupteur différentiel**. Relie le L de l’alimentation à son **Lin** et le N de l’alimentation à son **Nin**.

## step:wire-the-washer

Relie le **Lout** de l’interrupteur différentiel au L du lave-linge, et son **Nout** au N du lave-linge. Le E du lave-linge est déjà relié à la terre.

## step:run-the-washer

Appuie sur **Lancer**. Le lave-linge tire environ 8,7 A à travers l’interrupteur différentiel, et rien ne fuit.

## tip:wire-the-rcd-in

La phase et le neutre passent tous les deux par un interrupteur différentiel.

## tip:wire-the-washer

Les bornes de sortie sont du côté de l’interrupteur différentiel qui donne sur le lave-linge.

## tip:run-the-washer

Appuie sur Lancer et laisse-le fonctionner.

## hint:rcd-live-in

Relie le L de l’alimentation au Lin de l’interrupteur différentiel.

## hint:rcd-neutral-in

Relie le N de l’alimentation au Nin de l’interrupteur différentiel.

## hint:washer-live

Relie le Lout de l’interrupteur différentiel au L du lave-linge.

## hint:washer-neutral

Relie le Nout de l’interrupteur différentiel au N du lave-linge.

## hint:washer-off

Aucun courant ne passe par l’interrupteur différentiel. Le circuit fonctionne-t-il ?

## deeper:thirty-milliamps

Un interrupteur différentiel compare le courant qui sort sur la phase avec celui qui revient sur le neutre. Ils doivent être égaux. Si 30 mA ou plus manquent, le courant passe où il ne devrait pas, peut-être par une personne. L’interrupteur différentiel coupe l’alimentation en une fraction de seconde.
