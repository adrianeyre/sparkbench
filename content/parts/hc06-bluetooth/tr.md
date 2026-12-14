<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-06**, HC-05'in daha basit kuzeni olan bir Bluetooth seri modülüdür. Onu bir kartın seri portuna bağlayın; kartın TX'ten gönderdiği Bluetooth üzerinden bir telefona gider, telefonun gönderdiği de 9600 baud'da kartın RX'ine gelir.

HC-05'in altı pini varken bunun dört pini vardır (VCC, GND, TXD ve RXD): EN ya da STATE yoktur. Yalnızca bağımlı (slave) olabilir, bu yüzden bir telefonun ya da ana (master) bir HC-05'in ona bağlanmasını bekler; kendisi hiçbir zaman bağlantı başlatamaz. VCC 3.6 ile 6 V arası alır, RXD ve TXD 3.3 V ile çalışır, bu yüzden 5 V'luk bir kartın TX'i bir bölücü (1 kΩ ve 2 kΩ) üzerinden RXD'ye gider.

Hiçbir şey bağlı değilken, basılacak bir düğme olmadan AT komutlarına yanıt verir. Yanıtlarında satır sonu yoktur: `AT` OK verir, `AT+NAMEROBOT` onu yeniden adlandırır ve OKsetname verir. Kartın yalnızca bağlanılmayı beklediği, telefonla kontrol edilen projeler için uygundur.
