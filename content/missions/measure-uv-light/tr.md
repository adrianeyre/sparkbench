## title

UV ışığını ölç

## summary

VEML6070 cildi yakan türden morötesi ışığı ölçer. Bir kart onu I2C üzerinden okur.

## complete

UV ölçerin çalışıyor. VEML6070 karta I2C üzerinden bir sayı gönderir. UV indeksi ne kadar büyükse sayı da o kadar büyüktür. Modülün kendi yukarı çekme dirençleri yok, bu yüzden iki adet 4,7 kΩ’luk direnç SDA ve SCL’yi yüksek tutar.

## step:add-uv

**UV sensörü (VEML6070)** ekle. VIN’i kartın **5V** pinine, GND’si siyah telin yanına gider. SDA’sı **A4**’e, SCL’si **A5**’e gider; iki adet 4,7 kΩ’luk direncin yanında.

## step:read-uv

**Çalıştır** düğmesine bas ve **Seri monitör**’ü aç. Kart UV ışık düzeyini yazdırır. Sonra sensörü seç ve **UV indeksi**’ni 11’e çıkar. Düzey yükselir.

## tip:read-uv

**Çalıştır** düğmesine bas, sonra sensörü seç ve **UV indeksi**’ni yükselt.

## hint:needs-uv

**UV sensörü (VEML6070)**’i **Parçalar** çekmecesinden sürükle.

## hint:short-circuit

- ve − tarafları doğrudan birbirine bağlı. Onları bağlayan kabloyu çıkar.

## hint:vin-not-to-5v

Sensörün VIN’i, kartın **5V** pini ile aynı sütunda olmalı.

## hint:gnd-not-to-minus

Sensörün GND’si siyah telle aynı sütunda olmalı.

## hint:sda-not-on-a4

Sensörün SDA’sı, kartın **A4** pini ile aynı sütunda olmalı.

## hint:scl-not-on-a5

Sensörün SCL’si, kartın **A5** pini ile aynı sütunda olmalı.

## hint:no-reading

Kart hiç UV okuması yazdırmadı. **Çalıştır** düğmesine bas ve sensörden gelen telleri kontrol et.

## hint:uv-not-raised

Düzey yükselmedi. Devre çalışırken sensörü seç ve **UV indeksi**’ni 11’e çıkar.

## deeper:uv-index

UV indeksi 0’dan 11’e ya da daha fazlasına kadar gider. 2’ye kadar düşüktür. 3’ten 5’e kadar ortadır: güneş kremi sür. 8’den 10’a kadar çok yüksektir. Sensör yalnızca UV ışığını görür, bu yüzden UV’yi engelleyen bir pencere güneşi ondan gizler.
