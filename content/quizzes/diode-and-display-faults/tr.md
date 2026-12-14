## title

Arızalı diyotlar ve göstergeler

## summary

Her devre çalışmalı, ama bir şey yanlış. Bul onu.

## question:guard-1n4007

Bir 1N4007 diyot bu LED'i koruyor ama LED karanlık kalıyor. Yanlış olan ne?

## hint:guard-1n4007

Diyottaki şeride bak. Hangi yöne bakmalı?

## explain:guard-1n4007

1N4007 ters takılmış, bu yüzden akımı engelliyor. Şerit (katot) pilden uzağa, LED'e bakmalı.

## question:guard-bat85

Bir BAT85 Schottky diyot bu LED'i besliyor ama LED karanlık kalıyor. Yanlış olan ne?

## hint:guard-bat85

Schottky diyot da bir diyottur. Şeridi hangi yöne bakıyor?

## explain:guard-bat85

BAT85 ters çevrilmiş, bu yüzden akımı engelliyor. Geri çevir, LED yanar.

## question:zener-backwards

5,1 V'luk bir Zener diyot LED için 5,1 V tutmalı ama LED karanlık kalıyor. Yanlış olan ne?

## hint:zener-backwards

Zener, gerilimini yalnızca ters bağlıyken tutar: şerit + tarafına.

## explain:zener-backwards

Zener ters takılmış. İleri yönde sıradan bir diyot gibi davranır ve yalnızca 0,7 V tutar, bu LED için çok az. Ters bağlıyken 5,1 V tutar.

## question:anode-common-to-minus

Ortak anotlu bir göstergenin a segmenti ile bir LED seri bağlı ve ikisi de parlamalı, ama karanlık kalıyorlar. Yanlış olan ne?

## hint:anode-common-to-minus

Ortak anotlu bir göstergenin ortak bacağı nereye gitmeli?

## explain:anode-common-to-minus

Ortak bacak − tarafında, ama ortak anotlu bir gösterge onu + tarafında ister. O zaman her segment, direnci üzerinden − tarafına çekildiğinde yanar.

## question:rgb-common-to-minus

Ortak anotlu bir RGB LED'in kırmızı bacağı ile bir LED seri bağlı ve ikisi de parlamalı, ama karanlık kalıyorlar. Yanlış olan ne?

## hint:rgb-common-to-minus

Ortak anotlu bir RGB LED'in ortak bacağı nereye gitmeli?

## explain:rgb-common-to-minus

Ortak bacak − tarafında, ama ortak anotlu bir LED onu + tarafında ister. İki uç da − tarafındayken hiç akım akamaz.

## question:bar-loose

Bir LED çubuk göstergenin bir segmenti ile bir LED seri bağlı ve ikisi de parlamalı, ama karanlık kalıyorlar. Yanlış olan ne?

## hint:bar-loose

Yanan segmentin her bacağının bir Kabloyla aynı sütunu paylaştığını kontrol et.

## explain:bar-loose

Segmentin katot bacağı kendi sütununda. Onu LED'e bağlayan hiçbir şey yok, bu yüzden segmentten akım akamaz.

## question:bridge-ac-open

Bir köprü doğrultucu LED'i yakmalı ama LED karanlık kalıyor. Yanlış olan ne?

## hint:bridge-ac-open

Köprünün iki ~ bacağına bak.

## explain:bridge-ac-open

Köprünün bir ~ bacağı beslemeye bağlı değil. Köprünün her iki ~ bacağının da bağlı olması gerekir, yoksa içinden akım akamaz.
