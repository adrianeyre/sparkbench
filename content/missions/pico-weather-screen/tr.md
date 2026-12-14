<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

Python ile bir Pico hava durumu ekranı

## summary

Küçük bir hava durumu ekranı yap: Pico tarzı karttaki bir Python Programı bir DHT22'yi okur ve ölçümü bir OLED ekrana çizer.

## complete

Hava durumu ekranın çalışıyor. Bir sensör, bir ekran ve birkaç satır Python: evdeki bir termostat odanın durumunu sana böyle gösterir.

## step:add-sensor

**Pico tarzı kart** üzerinde bir **Python** Programı yüklü. Okumak için kartı seç. Program her iki saniyede bir **DHT22**'den sıcaklığı ve nemi (havanın ne kadar nemli olduğunu) ister. Sonra bunları bir ekrana çizer.

Önce **DHT22**'yi ekle. **VCC** pinini **3V3** pinine, **DATA** pinini **GP15** pinine ve **GND** pinini **GND** pinine bağla.

## step:add-screen

Şimdi **OLED ekranı** ekle. Ekran **I2C** üzerinden konuşur: iki kablo, veri için **SDA** ve saat için **SCL**. **GND** pinini **GND** pinine, **VCC** pinini **3V3** pinine, **SCL** pinini **GP5** pinine ve **SDA** pinini **GP4** pinine bağla.

## step:run-it

**Çalıştır**'a bas. Biraz sonra ekran sıcaklığı ve nemi gösterir. DHT22'yi seç ve **Sıcaklık** değerini değiştir: ekran iki saniye sonra onu takip eder.

## tip:run-it

**Çalıştır**'a bas ve OLED ekranı izle.

## hint:sensor-not-wired

DHT22'nin bağlanacak üç kablosu var: **VCC** pinini **3V3** pinine, **DATA** pinini **GP15** pinine ve **GND** pinini **GND** pinine bağla. Üçüncü pini boş kalır.

## hint:screen-not-wired

Ekranın dört kabloya ihtiyacı var: **GND** pinini **GND** pinine, **VCC** pinini **3V3** pinine, **SCL** pinini **GP5** pinine ve **SDA** pinini **GP4** pinine bağla. SDA ile SCL'nin yer değiştirmediğini kontrol et.

## hint:screen-blank

Ekran henüz bir ölçüm göstermiyor. Biraz daha çalışmasına izin ver. Boş kalırsa kodun altındaki hatayı oku: hata, sorun çıkan satırı söyler.

## deeper:one-wire

DHT22 tüm ölçümünü tek bir DATA kablosundan gönderir: kısa ve uzun darbelerden oluşan 40 bit. `sensor.measure()` bir ölçüm ister ve darbeleri çözer. Sensörün iki ölçüm arasında yaklaşık iki saniyeye ihtiyacı var, bu yüzden Program iki saniye uyur.

## deeper:i2c

I2C sayesinde birçok Bileşen aynı iki kabloyu paylaşabilir. Her birinin bir adresi vardır ve ekran 0x3C adresine yanıt verir. Program bu adresi hiç yazmaz: sen başka bir adres vermezsen `SSD1306_I2C` 0x3C kullanır.
