<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL345**, üç eksenli bir ivmeölçerdir. Yerçekiminin hangi yöne çektiğini hisseder, böylece bir kart ne kadar eğik olduğunu anlayabilir; ayrıca sert bir vuruşu ya da çift vuruşu kendi başına fark edip bir kesme pini tetikleyebilir.

Sekiz pinli bir başlığı olan küçük bir kart üzerindedir: GND, VCC, CS, INT1, INT2, SDO, SDA ve SCL. CS yüksekken (modül onu yukarı çeker) I2C ile konuşur: SDO düşük ya da açıkken 0x53 adresinde, SDO yüksekken 0x1D adresinde yanıt verir. CS'yi düşüğe çekersen bunun yerine SPI ile konuşur; SDA veri girişi, SDO veri çıkışı, SCL saat olur.

Aralığı ±2 g, ±4 g, ±8 g ya da ±16 g'dir ve tam çözünürlük modunda her adım yaklaşık 4 mg'dir. Eğim alarmları, vuruşla kontrol, su terazileri ve düşme algılayıcıları için uygundur.
