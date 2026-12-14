<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TDS algılayıcısı**, toplam çözünmüş katıları ölçer: suda ne kadar tuz, mineral ve başka maddenin çözündüğünü, milyonda bir (ppm) cinsinden. Musluk suyu çoğu zaman 100–300 ppm, yağmur suyu ise 0'a yakındır.

İki pinli bir prob suya girer ve kablosu üç pinli küçük bir karta takılır: A (sinyal), + (3.3–5.5 V) ve −. A, kartın kübik eğrisi boyunca 0'dan 1000 ppm'e kadar 0 V'tan yaklaşık 2.3 V'a çıkar: ppm = (133.42 V³ − 255.86 V² + 857.39 V) × 0.5. Ilık su elektriği daha iyi iletir, bu yüzden okuma 25 °C'nin üstündeki her °C için yaklaşık %2 artar; bir Program bunu voltajı 1 + 0.02 × (sıcaklık − 25) ile bölerek düzeltir.

Çalıştır sırasında **Çözünmüş katılar (TDS)**'yi ve suyun **Sıcaklık**'ını ayarlayın.
