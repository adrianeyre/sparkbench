<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

Una stazione meteo Wi-Fi

## summary

Manda letture della temperatura con un Wi-Fi finto dalla scheda stile NodeMCU, e guardale arrivare nel Monitor di rete.

## complete

La tua stazione meteo è online. Le sue letture viaggiano via Wi-Fi fino a un server, come un sensore di una casa smart. Niente è uscito dal tuo browser: la rete è finta.

## step:add-sensor

La **scheda stile NodeMCU** ha il Wi-Fi integrato. Il suo programma si collega a una rete finta, poi manda la temperatura a un server ogni due secondi. Seleziona la scheda per leggerlo.

Aggiungi un **DHT22**. Collega il suo **VCC** a **3V3**, il suo **DATA** a **D2** e il suo **GND** a **GND**.

## step:run-it

Premi **Avvia** e apri il **Monitor di rete**. La scheda si collega alla rete, poi ogni lettura appare come un **POST** a **/weather**, con dentro la temperatura.

## tip:run-it

Premi **Avvia**, poi apri il **Monitor di rete** per vedere cosa manda la scheda.

## step:warm-it

Ora scalda la stanza. Seleziona il **DHT22** e metti la sua **Temperatura** a **30**. Il POST successivo porta **t=30.0**.

## tip:warm-it

Seleziona il DHT22 e metti **Temperatura** a **30** mentre è in funzione.

## hint:sensor-not-wired

Il DHT22 ha bisogno di tre fili: **VCC** a **3V3**, **DATA** a **D2** e **GND** a **GND**. Lascia libero il suo terzo pin.

## hint:nothing-sent

Al server non è ancora arrivato niente. Lascialo andare: collegarsi alla rete richiede un momento. Apri il **Monitor seriale** per vedere cosa dice la scheda.

## hint:not-warmer

Metti la **Temperatura** del DHT22 esattamente a **30**, poi aspetta il POST successivo.

## deeper:post

Un POST manda dati a un server. Qui il contenuto è `t=` seguito dalla temperatura, e il server risponde con un codice: 200 vuol dire che è stato salvato. Una vera stazione meteo manderebbe i dati a un server su internet. Sparkbench tiene tutto dentro il tuo browser.
