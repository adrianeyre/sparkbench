<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TXS0108** seviye çevirici, iki mantık gerilimini sekiz hatta aynı anda, her iki yönde ve yön pini olmadan birleştirir. A tarafı düşük gerilimde çalışır, VA'da 1,2 ile 3,6 V; B tarafı yüksek gerilimde, VB'de 1,65 ile 5,5 V. A1'deki yüksek, B1'de VB gerilimiyle yüksek olarak çıkar; B1'deki 5 V'luk yüksek de A1'de en fazla VA olarak çıkar.

İki sıralı küçük bir kart üzerindedir: bir sırada VA, A1'den A8'e ve OE, diğerinde VB, B1'den B8'e ve GND. Kanalların çalışması için OE yüksek olmalıdır (VA'ya bağla); düşükken iki taraf da boşta kalır. VA her zaman düşük besleme olmalıdır.

Her kanal sinyalleri zayıf pull-up'lı bir anahtardan geçirir, bu yüzden 5 V'luk bir sensörün çıkışını 3,3 V'luk bir karta vermek gibi mantık girişleri için uygundur ama LED'ler ya da akım isteyen başka yükler için değil.
