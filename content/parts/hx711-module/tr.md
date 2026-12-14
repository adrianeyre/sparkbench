<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HX711**, yük hücreleri için yapılmış bir yükselteç ve çeviricidir. Bir yük hücresinin çıkışı çok küçüktür, tam yükte beslemesinin yaklaşık binde biri, bu yüzden HX711 onu 128 kat yükseltir ve 24 bitlik bir sayıya çevirir.

Bir kartla I2C değil, kendi iki kablosunda konuşur: kart **SCK**'yı darbeler ve her biti **DT**'de okur. A kanalı (A+ ve A−) 128 ya da 64 kazançla, B kanalı (B+ ve B−) 32 ile okur. Saniyede 10 okuma yapar. **E+** ve **E−** yük hücresinin köprüsünü besler.

Mutfak tartılarının, bagaj tartılarının ve arı kovanı tartılarının kalbidir.
