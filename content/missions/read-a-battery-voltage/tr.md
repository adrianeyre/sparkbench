## title

Pil gerilimini oku

## summary

Gerilim sensörü modülü bir pilin gerilimini küçültür, böylece 5 V'luk bir kart onu okuyabilir. Düşük pil uyarısı ekle.

## complete

Pil bekçin çalışıyor. Modülün içinde iki direnç pil gerilimini beşe böler, bu yüzden 9 V, S pininde 1,8 V olur ve kart bunu A0'dan okuyabilir. Program gerçek gerilimi yazdırmak için beşle çarpar ve gerilim 7,5 V'un altına düşünce LED'i yakar.

## step:add-led

**Gerilim sensörü modülü** zaten Tezgâh'ta, pile ve kartın **A0** pinine bağlı. Uyarı için kırmızı bir **LED** ve 220 Ω'luk bir direnç ekle. Direnç kartın **D13** pininden LED'in uzun bacağına gider. Kısa bacak siyah kablonun yanına gider. **Çalıştır**'a bas. Pil yeni, bu yüzden LED karanlık kalır.

## step:flatten-the-battery

Pili seç ve **Gerilim**'ini 6 V'a düşür, sanki bitiyormuş gibi. Kart yeni gerilimi yazdırır ve LED yanar.

## tip:flatten-the-battery

Pili seç, sonra Devre çalışırken **Gerilim** ayarını düşür.

## hint:needs-led

**Parçalar** çekmecesinden bir **LED** sürükle.

## hint:short-circuit

- ve − taraflar doğrudan birleşmiş. Onları birleştiren kabloyu çıkar.

## hint:s-not-on-a0

Modülün S kablosu kartın **A0** pinine ulaşmalı. Zaten bağlı: yerini değiştirme.

## hint:led-not-on-d13

Direnç ve LED, kartın **D13** pininden siyah kabloya bir zincir oluşturmalı. LED'in uzun bacağı dirence bakar.

## hint:led-dark

LED yanıyor ama pil yeni. LED'in bacaklarını kontrol et.

## hint:led-lit-early

LED yanıyor ama pil yeni. LED'in bacaklarını kontrol et.

## hint:no-reading

Kart hiç gerilim yazdırmadı. **Çalıştır**'a bas ve biraz bekle.

## hint:led-lit

LED akımı henüz doğru değil.

## hint:battery-still-good

LED karanlık. Pili seç ve **Gerilim**'ini 7,5 V'un altına düşür.

## deeper:divide-by-five

Modülün iki direnci 30 kΩ ve 7,5 kΩ. Küçük olan gerilimin beşte birini alır. 25 V'a kadar olan gerilim S'de 5 V'a kadar verir, bu yüzden modül 5 V'luk bir kartta 25 V'a kadar okur. Bir pilin + ucunu hiçbir zaman doğrudan bir kartın pinine bağlama.
