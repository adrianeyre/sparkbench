<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AS7341**, spektral bir renk algılayıcısıdır. Yalnızca kırmızı, yeşil ve mavi yerine ışığı menekşeden (415 nm) koyu kırmızıya (680 nm) kadar sekiz dar renk bandına ayırır; ayrıca açık ışığı ve yakın kızılötesini de ölçer: toplam on bir kanal. Önündeki rengi okur.

Kartın yedi pini vardır: VIN, 3Vo, GND, SCL, SDA, INT ve GPIO. Regülatörü sayesinde 3.3 V ya da 5 V ile çalışır ve I2C adresi 0x39'da yanıt verir. Çipin altı dönüştürücüsü vardır, bu yüzden bir kart önce F1'den F4'e, sonra F5'ten F8'e kadar okur ve bunları çipin içinde değiştirir.

Renk eşleştirme, bitki lambalarını kontrol etme ve basit spektrometreler için uygundur.
