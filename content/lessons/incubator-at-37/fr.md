## title

Une couveuse à 37 °C

## summary

Les œufs doivent rester à 37 °C pour éclore. Un thermostat garde une petite résistance juste là.

## overview

Une poule couve ses œufs pour les garder vers 37 °C. Une **couveuse** fait le même travail avec une résistance et un thermostat.

La résistance est petite : seulement 100 W. Seule, elle chaufferait la boîte à 60 °C, bien trop chaud. Le thermostat l'éteint juste au-dessus de 37 °C et la rallume juste en dessous.

L'écart du thermostat est petit lui aussi, 1 °C, donc les œufs restent à moins d'un degré de 37 °C.

## components

- **Secteur** : 230 V alternatif.
- **Thermostat** : réglé sur 37 °C, avec un écart de 1 °C.
- **Résistance chauffante** : 100 W. Elle chauffe vite, puis le thermostat la maintient.

## circuit

Appuie sur **Lancer** et sélectionne la résistance chauffante. Elle chauffe jusqu'à 37 °C, puis reste tout près.

Sélectionne le thermostat et regarde ses contacts s'ouvrir et se fermer. À chaque ouverture, la résistance refroidit un peu. À chaque fermeture, elle rechauffe.

Agrandis l'**Écart de commutation** du thermostat. La température varie davantage, mais il clique moins souvent.

## maths

Le thermostat maintient la résistance entre :

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

La résistance fait {{ heater.power : W }}. Elle n'est allumée que pendant une partie de chaque cycle, donc sa puissance moyenne est plus faible.

## deeper:duty-cycle

La part du temps où la résistance est allumée s'appelle le rapport cyclique. Vers 37 °C, elle chauffe vers 60 °C mais refroidit vers 20 °C, donc elle est allumée environ 17 parts sur 40 : à peu près 40 % du temps. La puissance moyenne est alors d'environ 40 W. Les meilleures couveuses utilisent un régulateur proportionnel qui règle la puissance en douceur au lieu de cliquer.
