<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

Bir Wi-Fi hava durumu istasyonu

## summary

NodeMCU tarzı karttan sahte Wi-Fi üzerinden sıcaklık ölçümleri gönder ve Ağ monitöründe gelişlerini izle.

## complete

Hava durumu istasyonun çevrimiçi. Ölçümleri, bir akıllı ev sensörü gibi Wi-Fi üzerinden bir sunucuya gider. Hiçbir şey tarayıcından dışarı çıkmadı: ağ sahte.

## step:add-sensor

**NodeMCU tarzı kart** içinde Wi-Fi var. Kartın Programı sahte bir ağa bağlanır, sonra her iki saniyede bir sıcaklığı bir sunucuya gönderir. Okumak için kartı seç.

Bir **DHT22** ekle. **VCC** pinini **3V3** pinine, **DATA** pinini **D2** pinine ve **GND** pinini **GND** pinine bağla.

## step:run-it

**Çalıştır**'a bas ve **Ağ monitörü** panelini aç. Kart ağa bağlanır. Sonra her ölçüm, **/weather** adresine giden bir **POST** olarak görünür ve içinde sıcaklık vardır.

## tip:run-it

**Çalıştır**'a bas, sonra kartın ne gönderdiğini görmek için **Ağ monitörü** panelini aç.

## step:warm-it

Şimdi odayı ısıt. **DHT22**'yi seç ve **Sıcaklık** değerini **30** yap. Bir sonraki POST **t=30.0** taşır.

## tip:warm-it

Devre çalışırken DHT22'yi seç ve **Sıcaklık** değerini **30** yap.

## hint:sensor-not-wired

DHT22'nin üç kabloya ihtiyacı var: **VCC** pinini **3V3** pinine, **DATA** pinini **D2** pinine ve **GND** pinini **GND** pinine bağla. Üçüncü pinini boş bırak.

## hint:nothing-sent

Sunucuya henüz hiçbir şey ulaşmadı. Çalışmaya devam etsin: ağa bağlanmak biraz zaman alır. Kartın ne dediğini görmek için **Seri monitör** panelini aç.

## hint:not-warmer

DHT22'nin **Sıcaklık** değerini tam olarak **30** yap, sonra bir sonraki POST'u bekle.

## deeper:post

POST bir sunucuya veri gönderir. Burada gövde `t=` ve sıcaklıktır. Sunucu da bir kodla yanıt verir: 200, verinin kaydedildiği anlamına gelir. Gerçek bir hava durumu istasyonu internetteki bir sunucuya gönderirdi. Sparkbench her şeyi tarayıcının içinde tutar.
