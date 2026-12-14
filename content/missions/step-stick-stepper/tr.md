## title

Bir NEMA 17'yi adım adım döndür

## summary

Bir step-stick sürücü, STEP ve DIR gibi iki basit sinyali, bir NEMA 17 step motorun ihtiyaç duyduğu bobin akımlarına çevirir.

## complete

NEMA 17'n bir yöne iki tur, sonra iki tur geri dönüyor; hızlanıp yavaşlıyor. STEP üzerindeki her darbe bir adımdır. DIR hangi yöne gideceğini söyler. A4988 ve DRV8825 sürücülerine step-stick denir ve aynı işi yaparlar. Kartın büyük bobin akımını kendisinin anahtarlaması hiç gerekmez.

## step:add-driver

Bir **step-stick sürücü** ekle. **A4988** iyi bir başlangıçtır; **DRV8825** de olur. STEP ve DIR pinleri kartın 3 ve 4 numaralı pinlerine gider. VMOT pini kırmızı kablonun yanına, GND pini siyah kablonun yanına gelir. A4988'de RST ile SLP'yi birleştir ve VDD'yi kartın 5 V'unun yanına koy.

## step:add-motor

Bir **Step motor NEMA 17** ekle. Dört teli sürücünün bobin pinlerine gider: ilk bobin için 1A ve 1B, ikinci bobin için 2A ve 2B. **Çalıştır**'a bas: motor iki tur döner, sonra iki tur geri döner.

## hint:needs-driver

**Parçalar** çekmecesinden A4988 gibi bir **step-stick sürücü** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:step-not-on-pin

Sürücünün STEP'i kartın 3 numaralı pini ile aynı sütunu paylaşmalı.

## hint:dir-not-on-pin

Sürücünün DIR'i kartın 4 numaralı pini ile aynı sütunu paylaşmalı.

## hint:vmot-not-to-plus

Sürücünün VMOT'u kırmızı kabloyla aynı sütunu paylaşmalı.

## hint:gnd-not-to-minus

Sürücünün GND'si siyah kabloyla aynı sütunu paylaşmalı.

## hint:needs-motor

**Parçalar** çekmecesinden bir **Step motor NEMA 17** sürükle.

## hint:motor-current

Motor henüz doğru akımı almıyor.

## hint:motor-still

Motorun bobinlerine akım ulaşmıyor. Tellerinin 1A, 1B, 2A ve 2B'ye vardığını ve sürücüde güç olduğunu kontrol et.

## hint:program-silent

Program hareketlerini bitirmedi. Motor duruyorsa sürücünün VDD'sinde güç olmayabilir ya da RST ile SLP birleştirilmemiş olabilir.

## deeper:microsteps

Bir NEMA 17 bir tur için 200 tam adım atar. Sürücü her adımı yarımlara, çeyreklere ve daha küçüklere de bölebilir. Bunu MS pinleri seçer. Daha küçük adımlar motoru daha pürüzsüz ve daha sessiz yapar.

## deeper:current-limit

Bir step-stick, bobin akımını senin ayarladığın **akım sınırında** tutar, böylece bobinler yanmaz. Motorun kendi 12 V'luk beslemesi, bobinlerinin ihtiyacından çok daha fazladır. Sürücü onu, tam doğru akımı veren darbelere böler.
