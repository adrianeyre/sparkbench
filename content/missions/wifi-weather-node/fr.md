<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

Une station météo Wi-Fi

## summary

Envoie des mesures de température par un faux Wi-Fi depuis la carte type NodeMCU, et regarde-les arriver dans le Moniteur réseau.

## complete

Ta station météo est en ligne. Ses mesures voyagent par Wi-Fi jusqu’à un serveur, comme un capteur de maison connectée. Rien n’a quitté ton navigateur : le réseau est faux.

## step:add-sensor

La **carte type NodeMCU** a le Wi-Fi intégré. Son programme rejoint un faux réseau, puis envoie la température à un serveur toutes les deux secondes. Sélectionne la carte pour le lire.

Ajoute un **DHT22**. Relie sa broche **VCC** à **3V3**, sa broche **DATA** à **D2** et sa broche **GND** à **GND**.

## step:run-it

Appuie sur **Lancer** et ouvre le **Moniteur réseau**. La carte rejoint le réseau, puis chaque mesure apparaît comme un **POST** vers **/weather**, avec la température dedans.

## tip:run-it

Appuie sur **Lancer**, puis ouvre le **Moniteur réseau** pour voir ce que la carte envoie.

## step:warm-it

Maintenant, réchauffe la pièce. Sélectionne le **DHT22** et règle sa **Température** sur **30**. Le POST suivant contient **t=30.0**.

## tip:warm-it

Sélectionne le DHT22 et règle **Température** sur **30** pendant que ça tourne.

## hint:sensor-not-wired

Le DHT22 a besoin de trois fils : **VCC** à **3V3**, **DATA** à **D2** et **GND** à **GND**. Laisse sa troisième broche vide.

## hint:nothing-sent

Rien n’est encore arrivé au serveur. Laisse tourner : rejoindre le réseau prend un moment. Ouvre le **Moniteur série** pour voir ce que dit la carte.

## hint:not-warmer

Règle la **Température** du DHT22 sur **30** exactement, puis attends le POST suivant.

## deeper:post

Un POST envoie des données à un serveur. Ici, le contenu est `t=` suivi de la température, et le serveur répond avec un code : 200 veut dire que c’est enregistré. Une vraie station météo enverrait ses mesures à un serveur sur Internet. Sparkbench garde tout dans ton navigateur.
