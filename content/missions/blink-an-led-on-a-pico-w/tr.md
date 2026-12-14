## title

Pico W üzerinde LED yakıp söndürme

## summary

Pico W tarzı bir kartta Wi-Fi vardır ve kendi küçük LED'i Wi-Fi çipine bağlıdır. İkinci bir LED'i GP15 pinine bağla ve ikisinin sırayla yanışını izle.

## complete

İki LED sırayla yanıyor. Pico W'daki Program, kendi LED'ini ve GP15 pinini her yarım saniyede zıt konuma getirir. Kendi LED'inin pin numarası yok: Wi-Fi çipinin üzerinde durur, bu yüzden MicroPython ona Pin("LED") der. Senin LED'inin bir dirence ihtiyacı var, çünkü bir pin kendi akımını sınırlayamaz.

## step:add-led

**Pico W tarzı kart**, Programı yüklü olarak **Tezgâh**'ta duruyor. Onu seç ve Programı oku. **GP15** pininden bir **LED**'in uzun bacağına (anoda) bir **direnç** ekle. LED'in kısa bacağını kartın **GND** pininin sütununa koy. Nereye gittiklerini görmek için **İpucu**'na bas.

## step:run

**Çalıştır**'a bas. Kendi LED'ine ve kart üzerindeki küçük LED'e bak. Sırayla yanıyorlar.

## tip:run

**Çalıştır**'a bas ve iki LED'in sırayla yanışını izle.

## hint:needs-led

**Parçalar** çekmecesinden bir **LED** sürükle.

## hint:needs-resistor

**Parçalar** çekmecesinden bir **direnç** sürükle.

## hint:led-not-wired

Direnç ve LED, kartın **GP15** pininden **GND** pinine tek bir yol oluşturmalı. LED'in uzun bacağı (anot) dirence bakmalı.

## hint:led-dark

**Çalıştır**'a bas ve bir saniye bekle. Kart GP15'i yüksekte tuttuğu sürece LED parlar.

## deeper:why-resistor

Karttaki bir pin 3,3 V verir. Kırmızı bir LED yaklaşık 2 V düşürür, bu yüzden direnç geri kalanı alır:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

Bu yeterince parlak ve güvenlidir. Bir pin 12 mA'den çok fazlasını veremez, bu yüzden direnç kartı da korur.
