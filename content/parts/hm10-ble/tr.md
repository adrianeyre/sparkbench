<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HM-10**, bir Bluetooth Low Energy (BLE ya da Bluetooth 4.0) seri modülüdür. HC-05 gibi bir kartın seri portunu 9600 baud'da bir telefona ya da başka bir HM-10'a aktarır, ama telefonların uygulamalar üzerinden konuştuğu ve çok daha az güç harcayan, daha yeni düşük enerjili Bluetooth türünü kullanır.

BLE farklı bir radyo türü olduğu için bir HM-10, bir HC-05'e ya da HC-06'ya bağlanamaz. Altı pini vardır: STATE (bağlıyken HIGH), VCC, GND, TXD, RXD ve BRK. BRK'yi LOW çekmek bağlantıyı koparır. VCC 3.6 ile 6 V arası alır, RXD ve TXD ise 3.3 V'tur, bu yüzden 5 V'luk bir kartın TX'i bir bölücüye ihtiyaç duyar.

Hiçbir şey bağlı değilken AT komutlarına yanıt verir: `AT+NAME?` OK+NAME: ve adını verir; `AT+ROLE1` onu aynı adlı başka bir HM-10'a bağlanan bir merkez (master) yapar. Telefon uygulamaları ve pille çalışan projeler için uygundur.
