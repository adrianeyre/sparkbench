## title

Un chronomètre à quatre chiffres

## summary

Compte les minutes et les secondes sur un afficheur à quatre chiffres, avec deux-points au milieu. Il n’a que deux fils de signal.

## complete

Le chronomètre compte. Les deux fils ressemblent à de l’I2C, mais ce n’en est pas : la puce TM1637 a son propre signal simple, donc deux broches quelconques de la carte conviennent.

## step:add-display

La carte a un Programme en **C** qui compte les secondes depuis son démarrage. Sélectionne la carte pour le lire.

Ajoute l’**afficheur 4 chiffres TM1637**. Relie **GND** à **GND**, **VCC** à **5V**, **CLK** à **D2** et **DIO** à **D3**.

## step:run-it

Appuie sur **Lancer**. Les chiffres comptent en avant, avec deux-points entre les minutes et les secondes.

## tip:run-it

Appuie sur **Lancer** et regarde les chiffres.

## hint:needs-display

Fais glisser un **afficheur 4 chiffres TM1637** du tiroir **Composants**.

## hint:display-not-wired

L’afficheur a besoin de quatre fils : **GND** à **GND**, **VCC** à **5V**, **CLK** à **D2** et **DIO** à **D3**.

## hint:display-dark

L’afficheur est éteint. Vérifie que **CLK** et **DIO** ne sont pas échangés, puis appuie sur **Lancer**.

## deeper:segments

Chaque chiffre est fait de sept segments, plus un point. La puce garde tous les segments allumés pour toi, un chiffre à la fois, très vite. La carte envoie juste un nombre de temps en temps. Les deux-points sont un segment de plus, allumé par un bit du nombre.
