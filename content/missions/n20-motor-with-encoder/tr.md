## title

Bir motorun turlarını say

## summary

Bir TB6612FNG, küçük bir N20 redüktörlü motoru çalıştırır. Enkoderi darbeler gönderir, böylece kart turları sayıp hızı söyleyebilir.

## complete

N20 dönüyor ve kart enkoder darbelerini sayıyor. Üç darbe motorun bir turudur, 300 darbe ise 100'e 1 dişli kutusu yüzünden milin bir turudur. Kart sayımı devir/dakikaya çevirir. Tur saymak, bir robotun ne kadar yol gittiğini bilme yoludur.

## step:add-driver

Bir **TB6612FNG sürücü** ekle. AIN1, AIN2, PWMA ve STBY pinleri kartın 7, 8, 5 ve 9 numaralı pinlerine gider. VM pini kırmızı kablonun yanına, VCC kartın 5V'una, GND pinleri de siyah kablonun yanına gider.

## step:add-motor

Bir **enkoderli N20 redüktörlü motor** ekle. İki motor pini sürücünün AO1 ve AO2'sine gider. Enkoder pini C1 kartın 2 numaralı pinine gider. GND'si siyah kablonun yanına, enkoder gücü de kartın 5V'una gider. **Çalıştır**'a bas: motor döner ve Seri monitör devir/dakikasını gösterir.

## hint:needs-driver

**Parçalar** çekmecesinden bir **TB6612FNG sürücü** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:ain1-not-on-pin

Sürücünün AIN1'i kartın 7 numaralı pinle aynı sütunu paylaşmalı.

## hint:pwma-not-on-pin

Sürücünün PWMA'sı kartın 5 numaralı pinle aynı sütunu paylaşmalı.

## hint:stby-not-on-pin

Sürücünün STBY'si kartın 9 numaralı pinle aynı sütunu paylaşmalı.

## hint:vm-not-to-plus

Sürücünün VM'si kırmızı kabloyla aynı sütunu paylaşmalı.

## hint:gnd-not-to-minus

Sürücünün GND'si siyah kabloyla aynı sütunu paylaşmalı.

## hint:needs-motor

**Parçalar** çekmecesinden bir **enkoderli N20 redüktörlü motor** sürükle.

## hint:motor-not-on-ao1

Motorun M1'i sürücünün AO1'iyle aynı sütunu paylaşmalı.

## hint:encoder-not-on-pin

Enkoderin C1'i kartın 2 numaralı pinle aynı sütunu paylaşmalı.

## hint:motor-current

Motor henüz doğru akımı almıyor.

## hint:motor-still

Motor dönmüyor. STBY'nin bağlı olduğunu kontrol et: STBY yükselene kadar sürücü uyur.

## deeper:standby-pin

TB6612FNG'nin bir bekleme pini vardır. Düşük tutulduğunda enerji tasarrufu için iki motoru da kapatır. Program sürücüyü uyandırmak için STBY'yi yükseltir, bu yüzden eksik bir STBY kablosu motoru durdurur.

## deeper:why-an-encoder

Enkodersiz bir motor çalışır, ama ne kadar döndüğünü kimse bilmez. Enkoder, bir turun her parçası için bir darbe üretir. Darbeleri say, turları bilirsin. İki enkoder kanalı ayrıca hangi yöne döndüğünü de söyler.
