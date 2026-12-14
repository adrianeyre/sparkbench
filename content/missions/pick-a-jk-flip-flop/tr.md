## title

Bir JK flip-flop seç

## summary

J ve K yüksek tutulunca bir JK flip-flop her saat kenarında durum değiştirir.

## complete

Her dokunuş LED'i çevirdi: yanık, sonra sönük, sonra yine yanık. J ve K ikisi de yüksekken JK flip-flop sürekli değişir. 74HCT112 ve 74LS112'nin her biri bundan iki tane taşır.

## step:add-chip

Bir **basmalı düğme** saat olmaya hazır. Ortadaki boşluğa, onun yanına çapraz olarak bir **JK flip-flop** çipi ekle. Hangisi olursa olur: 74HCT112 ya da 74LS112.

## step:add-led

Q çıkışından − tarafına 330 Ω'luk bir **direnç** ve kırmızı bir **LED** ekle. **Çalıştır**'a bas. **Basılı tut** ile düğmeye bir kez dokun. LED yanar. Tekrar dokun, söner.

## hint:needs-chip

**Parçalar** çekmecesinden JK flip-flop çipini sürükleyip ortadaki boşluğa bırak.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:did-not-toggle

LED sönük. Saat düğmesine bir kez dokun ve bırak. Bu çip saat düşerken, yani bıraktığında durum değiştirir.

## deeper:toggle

Bir JK flip-flopun iki denetim girişi vardır. J=1, K=0 Q'yu yüksek yapar. J=0, K=1 onu düşük yapar. J=1, K=1 onu **çevirir**. Bu çip, saat yüksekten düşüğe düştüğünde tepki verir.
