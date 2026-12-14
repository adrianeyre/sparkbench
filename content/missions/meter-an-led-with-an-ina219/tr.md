## title

INA219 ile bir LED'i ölç

## summary

INA219, besleme yoluna oturur ve gerilimi, akımı ve gücü bir karta bildirir. Onunla bir LED'i ölç.

## complete

Güç ölçerin çalışıyor. LED'in tüm akımı INA219'un içindeki küçük bir şönt direncinden geçer. Çip, üzerindeki küçük gerilimi ölçer ve akımı hesaplar. Kartı I2C üzerinden volt, miliamper ve miliwatt konusunda bilgilendirir.

## step:add-meter

**INA219 akım ve gerilim sensörü**'nü ekle. VCC'si kartın **5V** pinine, GND'si siyah kablonun yanına gider. SDA'sı **A4**'e, SCL'si **A5**'e gider. VIN+'sı kırmızı kablonun yanına, VIN−'si dirence gider; böylece LED'in akımı onun içinden geçer.

## step:read-power

**Çalıştır**'a bas ve **Seri monitör**'ü aç. Kart voltu, miliamperi ve miliwatı yazdırır. LED yaklaşık 20 mA çeker.

## tip:read-power

**Çalıştır**'a bas ve **Seri monitör**'ü aç.

## hint:needs-meter

**Parçalar** çekmecesinden bir **INA219 akım ve gerilim sensörü** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:vcc-not-to-5v

Ölçerin VCC'si kartın **5V** pini ile aynı sütunu paylaşmalı.

## hint:gnd-not-to-minus

Ölçerin GND'si siyah kabloyla aynı sütunu paylaşmalı.

## hint:sda-not-on-a4

Ölçerin SDA'sı kartın **A4** pini ile aynı sütunu paylaşmalı.

## hint:scl-not-on-a5

Ölçerin SCL'si kartın **A5** pini ile aynı sütunu paylaşmalı.

## hint:vinp-not-to-plus

Ölçerin VIN+'sı kırmızı kabloyla aynı sütunu paylaşmalı.

## hint:vinm-not-to-load

Ölçerin VIN−'si 330 Ω'luk dirençle aynı sütunu paylaşmalı.

## hint:no-reading

Kart hiçbir okuma yazdırmadı. **Çalıştır**'a bas ve ölçerden gelen kabloları kontrol et.

## hint:led-lit

LED akımı henüz doğru değil.

## hint:led-not-fed

LED'e hiç akım ulaşmıyor. Ölçer kırmızı kablo ile direncin arasında durmalı.

## deeper:shunt-resistor

INA219'un 0,1 Ω'luk bir şönt direnci var. 0,1 Ω'dan geçen 20 mA yalnızca 2 mV düşürür. Çipin yükselteci bunu okuyacak kadar hassastır ve cevabı I2C üzerinden bir sayı olarak gönderir. Ölçer besleme yolunda durduğu için yükün tüm akımını taşımak zorundadır.
