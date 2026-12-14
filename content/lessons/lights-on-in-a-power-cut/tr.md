## title

Elektrik kesintisinde ışık

## summary

Akülü yedek güç ünitesi şebekeden şarj olur. Şebeke kesilince akü ışıkları yanık tutar.

## overview

**Elektrik kesintisinde** şebeke gider. Lambalar, buzdolapları ve modemler hep birlikte durur.

**Akülü yedek güç ünitesi** bunu çözer. Elektrik varken büyük bir aküyü şarj eder. Akü bir **invertörü** besler, invertör de lambalar için şebeke elektriği üretir.

Şebeke kesilince lambalar için hiçbir şey değişmez. Baştan beri aküden çalışıyorlardı. Akü yalnızca şarj olmayı bırakır.

## components

- **Şebeke**: 230 V alternatif akım.
- **Akülü yedek güç ünitesi**: şarj cihazlı 24 V’luk bir akü. Şarj olurken yeşil ışığı yanar.
- **İnvertör**: akünün doğru akımını şebeke elektriğine çevirir.
- **Lamba**: 60 W.

## circuit

**Çalıştır** düğmesine bas. Lamba yanar, yeşil şarj ışığı da yanar.

Şebekeyi seç ve **Anahtar açık** işaretini kaldır, tıpkı bir elektrik kesintisindeki gibi. Şarj ışığı söner, ama lamba yanmaya devam eder.

## maths

Lamba {{ lamp.wattage : W }} kullanır. İnvertör % 90 verimlidir ve kendisi 10 W kullanır, bu yüzden akünün verdiği:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

24 V, 100 Ah’lik bir akü 2,4 kWh depolar, yani bu lambayı saatlerce yanık tutabilir.

## deeper:ups

Bilgisayarların kesintisiz güç kaynağı (UPS) böyle çalışır. "Online" bir UPS yükünü her zaman invertör üzerinden besler, bu yüzden şebeke kesildiğinde hiç boşluk olmaz. Daha ucuz bir "standby" UPS yükü şebekeden besler ve şebeke kesilince birkaç milisaniyede invertörüne geçer.
