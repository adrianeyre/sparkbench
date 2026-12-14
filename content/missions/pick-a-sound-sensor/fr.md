## title

Choisir un capteur de son

## summary

Un module capteur de son fait monter sa sortie quand il entend un bruit fort. Utilise-le pour faire clignoter une LED quand on tape dans les mains.

## complete

Ta lumière à claquement de mains fonctionne. Le micro du module écoute, et OUT passe à l’état haut quand le son dépasse son niveau. La LED s’allume tant que OUT est haut. Un capteur de choc est conçu pour entendre un coup sur une surface et tire sa sortie vers le bas à la place, donc sa LED fonctionnerait à l’envers.

## step:add-module

Ajoute un module **capteur de son**. Le **Capteur de son** ou le **Grand module capteur de son** conviennent. Son VCC va près du fil rouge, son GND près du fil noir et son OUT près de la résistance de 330 Ω. Appuie sur **Lancer**. La pièce est silencieuse, donc la LED reste éteinte.

## step:clap

Sélectionne le module et baisse le **Calme** à 10 %, comme si quelqu’un tapait dans ses mains. La LED s’allume.

## tip:clap

Sélectionne le module, puis fais glisser le **Calme** vers le bas pendant que le circuit tourne.

## hint:needs-module

Fais glisser un module **capteur de son** depuis le tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:vcc-not-to-plus

Le VCC du module doit partager une colonne avec le fil rouge.

## hint:gnd-not-to-minus

Le GND du module doit partager une colonne avec le fil noir.

## hint:out-not-to-led

Le OUT du module doit partager une colonne avec la résistance de 330 Ω.

## hint:led-dark

La LED est allumée, mais la pièce est silencieuse. Vérifie que OUT n’est pas relié au fil rouge.

## hint:led-lit-early

La LED est allumée, mais la pièce est silencieuse. Vérifie que OUT n’est pas relié au fil rouge.

## hint:led-lit

Le courant de la LED n’est pas encore bon.

## hint:too-quiet

La LED est encore éteinte. Sélectionne le module et baisse le **Calme** à 10 %.

## deeper:sensitivity-dial

Un vrai module de son a un petit cadran qui règle la force que doit avoir un son. Ici, le stimulus **Calme** représente le niveau sonore : un calme faible veut dire un bruit fort. Le capteur de son bascule à 40 %, le grand à 60 % et le capteur de choc à 20 %.
