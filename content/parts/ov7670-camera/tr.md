<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**OV7670**, küçük bir kamera modülüdür: vida dişli bir tutucudaki merceğin arkasında 640 × 480'lik bir görüntü algılayıcısı. Bir kart onu SCCB üzerinden (SIOC ve SIOD üzerinde, 0x21 adresinde I2C) kayıtlarını yazarak ayarlar, XCLK üzerinden ona bir saat verir ve her kareyi PCLK, HREF ve VSYNC ile zamanlanarak D0–D7'den bayt bayt okur.

2 × 9'luk başlığında 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET ve PWDN vardır. SIOC ve SIOD'nin 3.3 V'a 4.7 kΩ'luk pull-up'lara ihtiyacı vardır; modülde bunlar yoktur. Yalnızca 3.3 V ile çalışır: 5 V ona zarar verir. Kart üzerinde RESET yükseğe, PWDN düşüğe çekilmiştir.

Çalıştır sırasında **Kameranın önündeki resim**'i seçin; bir kareyi okuyan bir Program o resmi görür.
