## title

Bir melodi çipi seç

## summary

Bir melodi çipi bir şarkıyı saklar ve kendi kendine çalar. UM66 Jingle Bells çalar, UM3481 ise Neşeye Övgü çalar.

## complete

Çipin şarkısını çalıyor. Şarkıyı içinde saklar ve her notayı piezoya hızlı bir açık-kapalı sinyali olarak gönderir. İki çip de yalnızca üç bacağa ihtiyaç duyar, bu yüzden bir müzikli karta sığar. 3 V ile çalışırlar: yaklaşık 4,5 V’tan fazlası onlara zarar verir.

## step:add-chip

Pil 3 V verir, bir kartın içindeki düğme pil gibi. Bir **melodi çipi** ekle. **Melodi entegresi (UM3481)** Neşeye Övgü çalar. **Melodi entegresi (UM66)** da olur. VDD bacağı + hattına, VSS bacağı − hattına gider.

## step:add-piezo

Çipin OUT bacağından − hattına bir **piezo disk** ekle. **Çalıştır**’a bas ve sesi aç.

## hint:needs-chip

**Parçalar** çekmecesinden bir **melodi entegresi** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:chip-power

Çipin VDD bacağı + hattına gitmeli.

## hint:chip-ground

Çipin VSS bacağı − hattına gitmeli.

## hint:needs-piezo

**Parçalar** çekmecesinden bir **piezo disk** sürükle.

## hint:piezo-not-on-out

Piezonun + bacağı, çipin OUT bacağıyla aynı sütunda olmalı.

## hint:keep-running

Devreyi biraz daha çalışır tut.

## hint:no-sound

Piezo sinyal almıyor. Çipin bacaklarını ve piezonun + bacağını kontrol et.

## hint:stuck-on

Piezonun gerilimi hiç düşmüyor. − bacağının − hattına gittiğini kontrol et.

## deeper:same-chip-new-tune

İki çip aynı tasarımdır, yalnızca içine farklı bir şarkı yazılmıştır. UM3481 biraz daha hızlı çalar, dakikada yaklaşık 180 vuruşla. Her biri yaklaşık 0,1 mA çeker, bu yüzden bir düğme pil onları günlerce çalıştırabilir.
