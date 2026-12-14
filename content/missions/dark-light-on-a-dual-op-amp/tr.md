## title

Çift op-amp ile karanlık ışığı

## summary

Her çift op-amp karşılaştırıcı olarak çalışabilir. Bir ışık sensörü karanlık gördüğünde LED yakmak için birini kullan.

## complete

Karanlık ışığın çalışıyor. Op-amp’in geri beslemesi yok, bu yüzden yalnızca hangi girişin daha yüksek olduğunu sorar. Işık sensörü tarafı düğme tarafının üstüne çıkınca çıkış yükselir ve LED yanar. LM358, TL072, NE5532, MCP6002 ya da LM2904’ün hepsi bu işi yapar.

## step:add-op-amp

Bu kart 5 V’la çalışır. **Çift op-amp** ekle. **LM358** iyi bir başlangıç. **TL072**, **NE5532**, **MCP6002** ya da **LM2904** de olur. Pinleri çentikten itibaren say: 8. pin kırmızı tele, 4. pin siyah tele gider. 3. pin (+) ışık sensörünün yanına gider. 2. pin (−) düğmenin orta bacağının yanına gider. **Çalıştır** düğmesine bas.

## step:add-led

330 Ω’luk dirençten siyah tele bir **LED** ekle. Uzun bacağı dirence bakar. **Çalıştır** düğmesine bas. Oda aydınlık, bu yüzden LED kapalı. Işık sensörünü seç ve **Işık düzeyi**’ni 1 lux’e kadar aşağı kaydır.

## hint:needs-op-amp

Bir çift op-amp’i **Parçalar** çekmecesinden sürükle. LM358 iyi bir seçim.

## hint:short-circuit

- ve − tarafları doğrudan birbirine bağlı. Onları bağlayan kabloyu çıkar.

## hint:no-power

8. pin kırmızı telle aynı sütunda olmalı. 4. pin siyah telle aynı sütunda olmalı.

## hint:plus-not-on-sensor

3. pin (ilk op-amp’in + girişi) ışık sensörüyle aynı sütunda olmalı.

## hint:minus-not-on-knob

2. pin (ilk op-amp’in − girişi) düğmenin orta bacağıyla aynı sütunda olmalı.

## hint:led-not-on-output

Direnç ve LED, 1. pinden (çıkış) siyah tele kadar bir zincir oluşturmalı. LED’in uzun bacağı dirence bakar.

## hint:led-current

LED henüz yapması gerekeni yapmıyor.

## hint:still-bright

LED karanlık. Ortamı karart: devre çalışırken ışık sensörünü seç ve **Işık düzeyi**’ni düşür.

## deeper:low-supply

Buradaki bütün çift op-amp’lerin aynı sekiz bacağı var, bu yüzden serbestçe değiştirilebilir. Yine de beslemeyi kontrol et. MCP6002 5,5 V’luk bir parçadır. 9 V ona zarar verir. Bu kart bu yüzden 5 V’la çalışır; hepsi onu kabul eder. MCP6002 çıkışını neredeyse her raya kadar da salındırabilir. LM358 veya LM2904 beslemenin yaklaşık 1,5 V altında durur.
