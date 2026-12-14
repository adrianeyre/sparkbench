## title

Bir altılı tampon seç

## summary

Altılı bir tampon, bir ışık sensörünün gerilimini temiz bir yüksek ya da düşüğe çevirir.

## complete

Tampon, ışık sensöründen gelen yumuşak bir gerilimi sağlam bir yüksek ya da düşüğe çevirdi. Gün ışığında LED yanar. CD4050 ve 74HC4050 ikisi de girişi çıkışa, altı kez kopyalar.

## step:add-chip

Bir ışık sensörü (**LDR**) ve 10 kΩ'luk bir direnç, ışıkla değişen bir gerilim oluşturur. Ortadaki boşluğa, sensörün yanına çapraz olarak bir **altılı tampon** çipi ekle. İkisinden biri olur: CD4050 ya da 74HC4050.

## step:add-led

Çipin çıkışından − tarafına 330 Ω'luk bir **direnç** ve sarı bir **LED** ekle. **Çalıştır**'a bas. Aydınlık, bu yüzden LED yanar.

## hint:needs-gate

**Parçalar** çekmecesinden altılı tampon çipini sürükleyip ortadaki boşluğa bırak.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:led-off-when-it-should-be-on

LED sönük. Çipin gücü olduğunu ve LED'in doğru yöne baktığını kontrol et.

## deeper:buffer

Bir tampon, NOT kapısı gibi girişini ters çevirmez. Onu kopyalar, ama güçlü ve temiz bir çıkışla. LDR'yi seç ve **Işık düzeyi**'ni düşür: gerilim tamponun anahtarlama düzeyinin altına inince LED birden söner.
