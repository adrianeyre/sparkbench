<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4725**, bir dijitalden analoga çeviricidir. Bir kart ona I2C üzerinden 0 ile 4095 arasında bir sayı gönderir ve **OUT**, 0 V'tan besleme gerilimine kadar 4096 adımda sabit bir gerilim verir. 5 V'ta her adım yaklaşık 1,2 mV'tur.

Sayıyı kendi EEPROM'una da kaydedebilir. O zaman hiçbir kart onunla konuşmadan önce, her güç aldığında o gerilimle başlar. Kaydetmek yaklaşık 25 ms sürer.

**A0** iki adres arasında seçim yapar: düşükken 0x62 (modülün bıraktığı gibi) ve HIGH iken 0x63. Modülün SDA ve SCL üzerinde kendi pull-up dirençleri vardır. 2,7 V ile 5,5 V arasında çalışır.

Sabit ayar gerilimleri, yavaş dalga biçimleri ve analog devreler için test sinyalleri üretmek için kullanılır.
