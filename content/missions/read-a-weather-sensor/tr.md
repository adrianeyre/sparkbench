## title

Bir hava durumu sensörünü oku

## summary

DHT11 ya da DHT22 sıcaklığı ve nemi ölçer ve tek bir telle karta gönderir.

## complete

Hava durumu sensörün çalışıyor. DHT, sıcaklık ve nemi taşıyan kısa bir darbe dizisini DATA teli üzerinden karta gönderir. Kart bunları iki saniyede bir yazdırır. Sıcaklık 28 °C’yi geçince Program LED’i yakar. DHT22, DHT11’den daha hassastır.

## step:add-sensor

**DHT22** sensörü ekle. **DHT11** aynı işi görür. VCC’si kartın **5V** pinine, GND’si siyah telin yanına gider. DATA’sı kartın **D2** pinine gider.

## step:warm-the-air

**Çalıştır** düğmesine bas ve **Seri monitör**’ü aç. Kart sıcaklığı ve nemi yazdırır. Sensörü seç ve **Sıcaklık**’ı 30 °C’ye çıkar. LED yanar.

## tip:warm-the-air

**Çalıştır** düğmesine bas, sonra sensörü seç ve **Sıcaklık**’ı yükselt.

## hint:needs-sensor

**DHT22** ya da **DHT11**’i **Parçalar** çekmecesinden sürükle.

## hint:short-circuit

- ve − tarafları doğrudan birbirine bağlı. Onları bağlayan kabloyu çıkar.

## hint:vcc-not-to-5v

Sensörün VCC’si, kartın **5V** pini ile aynı sütunda olmalı.

## hint:gnd-not-to-minus

Sensörün GND’si siyah telle aynı sütunda olmalı.

## hint:data-not-on-d2

Sensörün DATA’sı, kartın **D2** pini ile aynı sütunda olmalı.

## hint:no-reading

Kart hiç okuma yazdırmadı. **Çalıştır** düğmesine bas, birkaç saniye bekle ve üç teli kontrol et.

## hint:led-lit

LED’in akımı henüz doğru değil.

## hint:air-still-cool

LED karanlık. Devre çalışırken sensörü seç ve **Sıcaklık**’ı 28 °C’nin üzerine çıkar.

## deeper:dht11-or-dht22

DHT11 0 ile 50 °C arasında tam derece ve yüzde 20 ile 90 arasında nem verir. DHT22 −40 ile 80 °C arasında derecenin onda biri ve yüzde 0 ile 100 arasında nem verir. İkisi de okumalar arasında iki saniyeye ihtiyaç duyar. Programları aynı kütüphaneyi kullanır, ama hangisine sahip olduğunu ona sen söylersin.
