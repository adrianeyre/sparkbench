## title

LED ızgarasında bir çarpı

## summary

8×8 ızgarada adreslenebilir 64 LED vardır. Çarpı oluşturan kırmızı ve mavi birer çapraz çiz.

## complete

Çarpı çizildi. 64 LED, ileri geri kıvrılan tek bir uzun zincirde duruyor, bu yüzden her ikinci satır tersten gidiyor. Programdaki küçük bir fonksiyon, x ve y değerini LED’in zincirdeki yerine çeviriyor.

## step:add-grid

Bir USB güç kaynağı kırmızı raya 5 V verir. Kartta iki çapraz çizen bir **C** Programı var. Okumak için kartı seç.

**RGB LED matris 8×8** ekle ve **D6**’dan **DIN**’ine **330 Ω’luk bir direnç** bağla. Raylar arasına **1000 µF’lık bir kondansatör** ekle. Izgaranın **VCC**’sini **+**’ya, **GND**’sini **−**’ye bağla.

## step:run-it

**Çalıştır** düğmesine bas. Kırmızı ve mavi çapraz ortada kesişir. On altı LED yanar.

## tip:run-it

**Çalıştır** düğmesine bas ve ızgaraya bak.

## hint:needs-grid

**RGB LED matris 8×8**’i **Parçalar** çekmecesinden sürükle.

## hint:grid-not-powered

Izgaranın **VCC**’si kırmızı **+** rayında, **GND**’si mavi **−** rayında olmalı.

## hint:needs-capacitor

Raylar arasına **1000 µF’lık bir kondansatör** ekle: **+** ucu **+**’ya, **−** ucu **−**’ye.

## hint:grid-dark

Izgara karanlık. **330 Ω’luk direncin** **D6**’dan **DIN**’e gittiğini, **DOUT**’a gitmediğini kontrol et. Sonra **Çalıştır** düğmesine bas.

## deeper:snake

Zinciri yılan gibi bağlamak uzun kablolardan tasarruf sağlar: bir satırın sonu, sonraki satırın başının hemen yanında olur. Bedelini Program öder. Tek numaralı satırlarda LED numarası sağdan sola gider, bu yüzden fonksiyon satırın sonundan geriye doğru sayar.
