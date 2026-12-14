<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VEML7700**, karanlık bir odanın loş ışığından (sayım başına yaklaşık 0.004 lx) parlak güneş ışığına (yaklaşık 120 000 lx) kadar lüks cinsinden ölçen bir ışık algılayıcısıdır. Fotodiyotunda insan gözüne uyan bir filtre vardır ve ikinci bir beyaz kanal tüm görünür ışığı görür.

Kartın beş pini vardır: VIN, 3Vo, GND, SCL ve SDA. Regülatörü sayesinde 3.3 V ya da 5 V ile çalışır; 3Vo o regülatörün çıkışıdır. Her zaman I2C adresi 0x10'da yanıt verir. Bir kart bir kazanç ve bir tümleme süresi seçer: daha uzun bir süre ve daha yüksek bir kazanç daha loş ışığı görür.

Işık ölçerler, bitki lambaları ve bir odanın parlaklığını izleyen ekranlar için uygundur.
