## title

Herhangi bir op-amp ile izleyici

## summary

Pek çok tekli op-amp aynı işi yapar. Birini kullanarak bir düğmenin gerilimini kopyala ve bir LED yak.

## complete

İzleyicin çalışıyor. Op-amp düğmenin gerilimini çıkışına kopyalar, LED de akımını düğmeden değil op-amp'tan alır. 741, TL071, OP07 ya da CA3140'ın hepsi bu işi yapar.

## step:add-op-amp

Tek bir **op-amp** ekle. Klasik **741** iyi bir başlangıçtır. **TL071**, **OP07** ya da **CA3140** da olur. + girişi düğmenin orta bacağının yanına gelir. Sonra çıkışından − girişine bir **Kablo** ekle. Buna **geri besleme** denir. **Çalıştır**'a bas. Çıkış düğmeyi kopyalar: yaklaşık 4,5 V.

## step:add-led

330 Ω'luk dirençten siyah kabloya bir **LED** ekle. Uzun bacağı dirence bakar. Düğmeyi seç ve **Düğme konumu**'nu 0,7 yap. **Çalıştır**'a bas. Çıkış hâlâ düğmeyi kopyalar ve LED yanar.

## hint:needs-op-amp

**Parçalar** çekmecesinden tek bir op-amp sürükle. 741 iyi bir seçimdir.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:no-power

Op-amp'ın + besleme pini kırmızı kabloyla aynı sütunu paylaşmalı. − besleme pini siyah kabloya gider.

## hint:input-not-on-knob

Op-amp'ın + girişi, düğmenin orta bacağıyla, yani sürgüyle aynı sütunu paylaşmalı.

## hint:no-feedback

Op-amp'ın çıkışını − girişine bir Kablo ile bağla.

## hint:output-wrong

Çıkış düğmeyi kopyalamıyor. Geri besleme Kablosunu ve **Düğme konumu**'nun ortada olduğunu kontrol et.

## hint:led-not-on-output

Direnç ve LED, op-amp'ın çıkışından siyah kabloya bir zincir oluşturmalı. LED'in uzun bacağı dirence bakar.

## hint:output-sags

Çıkış yaklaşık 6,3 V değil. Düğmenin **Düğme konumu**'nu 0,7 yap ve LED'in doğrudan düğmeye bağlı olmadığını kontrol et.

## hint:led-current

LED henüz yapması gerekeni yapmıyor.

## hint:led-dim

LED sönük. Düğmeyi 0,7'ye çevir ve **Çalıştır**'a bas.

## deeper:single-chips

Bu çiplerin hepsinin içinde bir op-amp ve aynı bacaklar var. İçleri farklıdır. 741 eski klasiktir. TL071 ve CA3140'ın giriş direnci çok yüksektir, bu yüzden düğmeyi neredeyse hiç yüklemezler. OP07 çok küçük hatalar için yapılmıştır, bu yüzden doğru kalır. Bir LED ve bir düğme için hangisi olsa olur.
