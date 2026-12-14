<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

Stacja pogodowa z Wi-Fi

## summary

Wysyłaj odczyty temperatury przez udawane Wi-Fi z płytki typu NodeMCU i patrz, jak docierają do Monitora sieci.

## complete

Twoja stacja pogodowa jest online. Jej odczyty lecą przez Wi-Fi do serwera, jak w czujniku inteligentnego domu. Nic nie wyszło poza twoją przeglądarkę: sieć jest udawana.

## step:add-sensor

**Płytka typu NodeMCU** ma wbudowane Wi-Fi. Jej program łączy się z udawaną siecią, a potem co dwie sekundy wysyła temperaturę do serwera. Zaznacz płytkę, żeby go przeczytać.

Dodaj **DHT22**. Połącz jego **VCC** z **3V3**, jego **DATA** z **D2**, a jego **GND** z **GND**.

## step:run-it

Naciśnij **Uruchom** i otwórz **Monitor sieci**. Płytka łączy się z siecią, a potem każdy odczyt pojawia się jako **POST** do **/weather**, z temperaturą w środku.

## tip:run-it

Naciśnij **Uruchom**, a potem otwórz **Monitor sieci**, żeby zobaczyć, co wysyła płytka.

## step:warm-it

Teraz ogrzej pokój. Zaznacz **DHT22** i ustaw jego wartość **Temperatura** na **30**. Następny POST niesie **t=30.0**.

## tip:warm-it

Zaznacz DHT22 i ustaw **Temperatura** na **30**, gdy obwód działa.

## hint:sensor-not-wired

DHT22 potrzebuje trzech przewodów: **VCC** do **3V3**, **DATA** do **D2** i **GND** do **GND**. Zostaw jego trzeci pin pusty.

## hint:nothing-sent

Do serwera jeszcze nic nie dotarło. Niech obwód działa: łączenie z siecią chwilę trwa. Otwórz **Monitor szeregowy**, żeby zobaczyć, co mówi płytka.

## hint:not-warmer

Ustaw w DHT22 wartość **Temperatura** na dokładnie **30**, a potem poczekaj na następny POST.

## deeper:post

POST wysyła dane do serwera. Tutaj treść to `t=` i temperatura, a serwer odpowiada kodem: 200 znaczy, że dane zapisano. Prawdziwa stacja pogodowa wysyłałaby je do serwera w internecie. Sparkbench trzyma wszystko w twojej przeglądarce.
