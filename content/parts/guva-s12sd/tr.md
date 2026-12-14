<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GUVA-S12SD**, morötesi ışık algılayıcısıdır. Fotodiyotu galyum nitrürden yapılmıştır; bu yalnızca UV-A ve UV-B ışığına (yaklaşık 240 ile 370 nm) tepki verir, bu yüzden sıradan lambalar ve görünür güneş ışığı onu kandıramaz. Karttaki bir op-amp onun minicik akımını bir voltaja çevirir.

Kartın üç pini vardır: GND, VCC ve OUT. 2.5 V ile 5 V arasında çalışır. OUT, **UV indeksinin her adımı için yaklaşık 0.1 V** verir, bu yüzden 0.5 V'luk bir okuma UV indeksi 5 demektir. Bir kart onu `analogRead` ile okur; öğrenilecek kütüphane yoktur.

UV indeksi ölçerler, güneş kremi hatırlatıcıları ve hava istasyonları için uygundur.
