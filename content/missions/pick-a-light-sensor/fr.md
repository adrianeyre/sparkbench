## title

Choisis un capteur de lumière

## summary

Une LDR laisse passer plus de courant quand la lumière est plus forte. Utilise n’importe quelle LDR pour faire briller une LED en plein jour.

## complete

Ta LDR fonctionne comme un interrupteur de lumière. Dans le noir, sa résistance est très élevée, donc presque aucun courant n’arrive à la LED. En pleine lumière, sa résistance tombe à quelques centaines d’ohms, et la LED brille. Une GL5516 et une GL5539 font le même travail, mais la GL5539 part d’une résistance plus élevée.

## step:add-ldr

Ajoute une **LDR**. N’importe laquelle convient : le **Capteur de lumière (LDR)**, la **LDR (GL5516)** ou la **LDR (GL5539)**. Une patte va près du fil rouge et l’autre près de la résistance de 330 Ω. Appuie sur **Lancer**, puis sélectionne la LDR et règle son **Niveau de lumière** sur 1 lx, comme s’il faisait nuit. La LED reste éteinte.

## step:shine-light

Maintenant, il fait jour. Sélectionne la LDR et monte son **Niveau de lumière** à 1000 lx. La LED brille.

## tip:shine-light

Sélectionne la LDR, puis fais glisser le **Niveau de lumière** vers le haut pendant que le Circuit tourne.

## hint:needs-ldr

Fais glisser une **LDR** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:ldr-not-in-loop

La LDR, la résistance et la LED doivent former une seule boucle du fil rouge au fil noir. Mets une patte de la LDR près du fil rouge et l’autre près de la résistance.

## hint:led-dark

La LED est allumée, mais elle devrait être éteinte. Sélectionne la LDR et règle le **Niveau de lumière** sur 1 lx.

## hint:too-bright

La LED est allumée, mais elle devrait être éteinte. Sélectionne la LDR et règle le **Niveau de lumière** sur 1 lx.

## hint:led-lit

Le courant de la LED n’est pas encore correct.

## hint:still-dark

La LED est toujours éteinte. Sélectionne la LDR et monte le **Niveau de lumière** pendant que le Circuit tourne.

## deeper:ldr-curve

Une LDR est un morceau de matériau dont la résistance baisse quand plus de lumière libère plus de porteurs de charge. La chute est forte : dix fois plus de lumière divise la résistance par trois ou quatre environ. Une GL5516 fait environ 7 kΩ à 10 lx. Une GL5539 fait environ 50 kΩ à 10 lx, donc il lui faut plus de lumière avant que la LED brille.
