<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VL53L0X**, bir lazer mesafe sensörüdür. Görünmez kızılötesi lazer ışığından bir darbe yollar ve ışığın geri dönmesinin ne kadar sürdüğünü, yani uçuş süresini ölçer. Bu, birkaç santimetreden yaklaşık 2 m'ye kadar milimetre cinsinden mesafeyi verir ve hedefin rengi onu etkilemez.

Altı pinli bir başlığı olan küçük bir kart üzerindedir: VIN, GND, SCL, SDA, GPIO1 ve XSHUT. 3,3 V ya da 5 V ile çalışır ve 0x29 I2C adresinde yanıt verir. XSHUT'u düşük tutarsan kapanır; iki sensöre farklı adresler vermek böyle olur: birini kapalı tut, diğerinin adresini değiştir, sonra ilkinin başlamasına izin ver. Bir okuma hazır olduğunda GPIO1 düşer.

Her okuma varsayılan olarak yaklaşık 33 ms sürer; daha uzun bir zamanlama bütçesi daha kararlı okumalar verir. Robot engel algılama, el algılama ve kısa mesafeleri hassas ölçmek için uygundur.
