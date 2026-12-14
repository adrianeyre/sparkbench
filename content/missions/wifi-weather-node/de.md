<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

Ein WLAN-Wetterknoten

## summary

Schick Temperaturwerte von der Platine im NodeMCU-Stil über simuliertes WLAN und sieh zu, wie sie im Netzwerkmonitor ankommen.

## complete

Dein Wetterknoten ist online. Seine Messwerte reisen über WLAN zu einem Server, wie bei einem Sensor im Smart Home. Nichts hat deinen Browser verlassen: Das Netzwerk ist nur simuliert.

## step:add-sensor

Die **Platine im NodeMCU-Stil** hat WLAN eingebaut. Ihr Programm verbindet sich mit einem simulierten Netzwerk und schickt dann alle zwei Sekunden die Temperatur an einen Server. Wähle die Platine aus, um es zu lesen.

Füge einen **DHT22** hinzu. Verbinde seinen **VCC** mit **3V3**, seinen **DATA** mit **D2** und seinen **GND** mit **GND**.

## step:run-it

Drücke **Start** und öffne den **Netzwerkmonitor**. Die Platine verbindet sich mit dem Netzwerk, dann erscheint jeder Messwert als **POST** an **/weather**, mit der Temperatur darin.

## tip:run-it

Drücke **Start** und öffne dann den **Netzwerkmonitor**, um zu sehen, was die Platine schickt.

## step:warm-it

Jetzt heizt du den Raum auf. Wähle den **DHT22** aus und stelle seine **Temperatur** auf **30**. Der nächste POST enthält **t=30.0**.

## tip:warm-it

Wähle den DHT22 aus und stelle die **Temperatur** auf **30**, während es läuft.

## hint:sensor-not-wired

Der DHT22 braucht drei Drähte: **VCC** an **3V3**, **DATA** an **D2** und **GND** an **GND**. Lass seinen dritten Pin frei.

## hint:nothing-sent

Beim Server ist noch nichts angekommen. Lass es laufen: Das Verbinden mit dem Netzwerk dauert einen Moment. Öffne den Bereich **Serieller Monitor**, um zu sehen, was die Platine sagt.

## hint:not-warmer

Stelle die **Temperatur** des DHT22 auf genau **30** und warte dann auf den nächsten POST.

## deeper:post

Ein POST schickt Daten an einen Server. Hier besteht der Inhalt aus `t=` und der Temperatur, und der Server antwortet mit einem Code: 200 heißt, dass er gespeichert wurde. Ein echter Wetterknoten würde an einen Server im Internet senden. Sparkbench behält alles in deinem Browser.
