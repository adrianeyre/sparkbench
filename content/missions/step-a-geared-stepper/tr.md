## title

Redüktörlü bir step motoru adımla

## summary

Küçük bir 28BYJ-48 step motor, bir kart pininin verebildiğinden daha fazla akıma ihtiyaç duyar. Bir ULN2003 sürücü kartı onu senin yerine adımlar.

## complete

Step motorun bir tam tur, sonra yarım tur geri döner. Kart dört pini bir düzen içinde gönderir. ULN2003 sürücü her birini güçlendirir, böylece motorun bobinleri yeterli akımı alır. Sürücüdeki dört LED, motor adım attıkça sırayla yanar. Motorun içindeki dişliler 2048 adımı milin bir turuna çevirir.

## step:add-driver

Bir **ULN2003 sürücü kartı** ekle. IN1’den IN4’e pinleri kartın 8, 9, 10 ve 11 numaralı pinlerine gider. VCC pini kırmızı kablonun, GND pini siyah kablonun yanına gelir.

## step:add-motor

Bir **28BYJ-48 step motor** ekle. Dört bobin teli sürücünün dört çıkış pinine gider: mavi, pembe, sarı ve turuncu. Kırmızı teli + rayına gider. **Çalıştır**’a bas: motor bir tur, sonra yarım tur geri döner.

## hint:needs-driver

**Parçalar** çekmecesinden bir **ULN2003 sürücü kartı** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:in1-not-on-pin

Sürücünün IN1’i kartın 8 numaralı piniyle aynı sütunda olmalı.

## hint:in4-not-on-pin

Sürücünün IN4’ü kartın 11 numaralı piniyle aynı sütunda olmalı.

## hint:vcc-not-to-plus

Sürücünün VCC’si kırmızı kabloyla aynı sütunda olmalı.

## hint:gnd-not-to-minus

Sürücünün GND’si siyah kabloyla aynı sütunda olmalı.

## hint:needs-motor

**Parçalar** çekmecesinden bir **28BYJ-48 step motor** sürükle.

## hint:red-not-to-plus

Motorun kırmızı teli + rayına bağlanmalı.

## hint:blue-not-on-driver

Motorun mavi teli sürücünün OUT4’üyle aynı sütunda olmalı.

## hint:orange-not-on-driver

Motorun turuncu teli sürücünün OUT1’iyle aynı sütunda olmalı.

## hint:program-silent

**Çalıştır**’a bas ve kartın Programını başlatması için biraz bekle.

## deeper:why-a-driver

Bu motorun her bobini yaklaşık 100 mA çeker. Bir kart pini yaklaşık 20 mA verir, bu yüzden işi tek başına yapamaz. ULN2003 yedi Darlington transistör anahtarı içerir. Her biri, küçük bir pin akımının büyük bir bobin akımını anahtarlamasını sağlar. Kartın üzerindeki küçük LED’ler hangi bobinlerin açık olduğunu gösterir.

## deeper:gearing

Step motor bir kez dönmek için 32 adım atar. İçindeki dişli kutusu bunu 64 kat yavaşlatır. Yani mil bir tur için 2048 adıma ihtiyaç duyar. Yavaş döner, ama güçlüdür.
