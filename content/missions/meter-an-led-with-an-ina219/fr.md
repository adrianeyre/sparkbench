## title

Mesurer une LED avec un INA219

## summary

Un INA219 se place sur le chemin de l’alimentation et indique la tension, le courant et la puissance à une carte. Mesure une LED avec lui.

## complete

Ton wattmètre fonctionne. Tout le courant de la LED passe par une minuscule résistance shunt à l’intérieur de l’INA219. La puce mesure la petite tension à ses bornes et calcule le courant. Elle indique à la carte les volts, les milliampères et les milliwatts par I2C.

## step:add-meter

Ajoute un **capteur de courant et de tension INA219**. Son VCC va à la broche **5V** de la carte et son GND près du fil noir. Son SDA va à **A4** et son SCL à **A5**. Son VIN+ va près du fil rouge et son VIN− à la résistance, pour que le courant de la LED passe par lui.

## step:read-power

Appuie sur **Lancer** et ouvre le **Moniteur série**. La carte affiche les volts, les milliampères et les milliwatts. La LED prend environ 20 mA.

## tip:read-power

Appuie sur **Lancer** et ouvre le **Moniteur série**.

## hint:needs-meter

Fais glisser un **capteur de courant et de tension INA219** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:vcc-not-to-5v

Le VCC du mesureur doit partager une colonne avec la broche **5V** de la carte.

## hint:gnd-not-to-minus

Le GND du mesureur doit partager une colonne avec le fil noir.

## hint:sda-not-on-a4

Le SDA du mesureur doit partager une colonne avec la broche **A4** de la carte.

## hint:scl-not-on-a5

Le SCL du mesureur doit partager une colonne avec la broche **A5** de la carte.

## hint:vinp-not-to-plus

Le VIN+ du mesureur doit partager une colonne avec le fil rouge.

## hint:vinm-not-to-load

Le VIN− du mesureur doit partager une colonne avec la résistance de 330 Ω.

## hint:no-reading

La carte n’a affiché aucune mesure. Appuie sur **Lancer** et vérifie les fils du mesureur.

## hint:led-lit

Le courant de la LED n’est pas encore bon.

## hint:led-not-fed

Aucun courant n’arrive à la LED. Le mesureur doit se trouver entre le fil rouge et la résistance.

## deeper:shunt-resistor

L’INA219 a une résistance shunt de 0,1 Ω. 20 mA à travers 0,1 Ω ne font chuter que 2 mV. L’amplificateur de la puce est assez sensible pour lire cela, et il envoie la réponse sous forme de nombre par I2C. Comme le mesureur se trouve sur le chemin de l’alimentation, il doit supporter tout le courant de la charge.
