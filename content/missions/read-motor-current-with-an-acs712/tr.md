## title

ACS712 ile motor akımını oku

## summary

ACS712 bir yükün akımını taşır ve onu izleyen bir gerilim verir. Bir kart bu gerilimi okur ve akımı hesaplar.

## complete

Akım ölçerin çalışıyor. Motorun bütün akımı ACS712'den geçer. OUT pini beslemenin yarısında, 2,5 V'ta durur ve her amper için 185 mV hareket eder. Kart OUT'u A0 pininden okur ve miliamperi hesaplar.

## step:add-motor

**ACS712 akım sensörü** zaten Tezgâh'ta, karta bağlı. IP+'ı kırmızı kabloda, IP−'ı bir yük bekliyor. Bir **DC motor** ekle. + bacağı, ACS712'nin IP− Kablosunun bittiği sütuna gider. − bacağı siyah kablonun yanına gider.

## step:run-motor

**Çalıştır**'a bas ve **Seri monitör**'ü aç. Motor çalışmaya başlar ve kart akımını miliamper olarak yazdırır.

## tip:run-motor

**Çalıştır**'a bas ve **Seri monitör**'ü aç.

## hint:needs-motor

**Parçalar** çekmecesinden bir **DC motor** sürükle.

## hint:short-circuit

- ve − taraflar doğrudan birleşmiş. Onları birleştiren kabloyu çıkar.

## hint:motor-not-on-ipm

Motorun + bacağı, ACS712'nin IP− Kablosunun ucuyla aynı sütunu paylaşmalı.

## hint:motor-not-to-minus

Motorun − bacağı siyah kabloyla aynı sütunu paylaşmalı.

## hint:out-not-on-a0

ACS712'nin OUT Kablosu kartın **A0** pinine ulaşmalı. Zaten bağlı: yerini değiştirme.

## hint:no-reading

Kart hiç değer yazdırmadı. **Çalıştır**'a bas ve motorun yerinde olduğunu kontrol et.

## hint:motor-turns

Motor akımı henüz doğru değil.

## hint:motor-not-fed

Motora hiç akım ulaşmıyor. İki bacağının da doğru sütunlarda olduğunu kontrol et.

## deeper:half-supply

Sensör akımı iki yönde de ölçebilir, bu yüzden sıfır akım aralığının ortasında durur: 2,5 V. 5 A'lik bir parça her amper için 185 mV hareket eder, −5 A'de yaklaşık 1,6 V'tan +5 A'de 3,4 V'a kadar. 10 bitlik okuyucusu olan bir kart yaklaşık 26 mA'lik adımlar görür.
