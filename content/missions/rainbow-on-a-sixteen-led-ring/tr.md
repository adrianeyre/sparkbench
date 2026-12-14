## title

16 LED’li halkada gökkuşağı

## summary

16 adreslenebilir LED’den oluşan bir halkayı dönen bir gökkuşağına çevir. Tek bir veri kablosu her LED’in rengini belirler.

## complete

Gökkuşağı dönüyor. Her LED veriyi bir sonrakine aktarır, bu yüzden tek bir kablo on altısına da ulaşır. Adreslenebilir herhangi bir LED parçası aynı şekilde çalışır: yalnızca LED sayısı değişir.

## step:add-ring

Bir USB besleme kırmızı raya 5 V verir ve kart gücünü oradan alır. Kartta gökkuşağı yapan bir **C** Programı var. Okumak için kartı seç.

**RGB LED halkası (16 LED)** ekle; **D6**’dan halkanın **DIN**’ine bir **330 Ω direnç** koy. Raylar arasına bir **1000 µF kondansatör** ekle. Halkanın **VCC**’sini **+**’ya, **GND**’sini **−**’ye bağla.

## step:run-it

**Çalıştır**’a bas. On altı LED’in hepsi gökkuşağının her renginde yanar ve renkler halkanın etrafında döner.

## tip:run-it

**Çalıştır**’a bas ve halkaya bak.

## hint:needs-ring

**Parçalar** çekmecesinden bir **RGB LED halkası (16 LED)** sürükle.

## hint:ring-not-powered

Halkanın **VCC**’si kırmızı **+** rayında, **GND**’si mavi **−** rayında olmalı.

## hint:needs-capacitor

Raylar arasına bir **1000 µF kondansatör** ekle: **+**’dan **+**’ya, **−**’den **−**’ye.

## hint:ring-dark

Halka sönük kalıyor. **330 Ω direncin** **D6**’dan **DIN**’e gittiğini, **DOUT**’a gitmediğini kontrol et. Sonra **Çalıştır**’a bas.

## deeper:hue

Program her LED için renk tonuna göre bir renk seçer; ton, renk çemberi boyunca giden 0 ile 255 arasında bir sayıdır. 0 numaralı LED başlangıç sayısını alır, sonraki her LED 16 fazlasını alır. Her turda başlangıç sayısı biraz ilerler ve gökkuşağı döner.
