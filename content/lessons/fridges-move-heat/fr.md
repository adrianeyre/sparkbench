## title

Comment un frigo déplace la chaleur

## summary

Un frigo pompe la chaleur hors de la boîte. Son thermostat fait tourner la pompe tant que l'intérieur est trop chaud.

## overview

Un frigo ne fabrique pas du froid. Il **déplace la chaleur**. Une pompe appelée **compresseur** pousse un gaz spécial dans une boucle de tuyaux.

Dans le frigo, le gaz se détend et devient froid, alors il prend de la chaleur. Dehors, à l'arrière, le compresseur le comprime et il devient chaud, alors il rend la chaleur. C'est pour ça que l'arrière d'un frigo est tiède.

Un **climatiseur** est la même machine : il déplace la chaleur de ta chambre vers l'extérieur.

Le thermostat d'un frigo marche à l'envers de celui d'un radiateur. Il se ferme quand il fait **trop chaud**, pour faire tourner le compresseur, et s'ouvre quand il fait assez froid.

## components

- **Secteur** : 230 V alternatif.
- **Thermostat** : son **Action** est **Garder au frais**, réglé sur 4 °C. Sa **Température** est celle de l'air dans le frigo.
- **Lampe** : elle s'allume quand le compresseur tournerait.

## circuit

Appuie sur **Lancer**. Le frigo est encore à température ambiante, donc le thermostat est fermé et la lampe est allumée : le compresseur tourne.

Sélectionne le thermostat et baisse sa **Température** à 2 °C. Les contacts s'ouvrent et la lampe s'éteint : le compresseur s'arrête. Remonte-la à 6 °C et il redémarre.

## maths

Le thermostat démarre le compresseur à :

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

et l'arrête à :

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Un frigo est une pompe à chaleur. Déplacer de la chaleur demande moins d'énergie qu'en produire : une bonne pompe à chaleur déplace 3 ou 4 joules de chaleur pour chaque joule d'électricité. À l'envers, la même machine peut chauffer une maison en prenant la chaleur de l'air froid ou du sol dehors. Ce rapport s'appelle le coefficient de performance.
