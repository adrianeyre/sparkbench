<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX31865**, bir **PT100** probunu okur: direnci 0 °C'de 100 Ω olan ve her derece için yaklaşık 0.39 Ω artan ince bir platin tel. Çip probdan küçük bir akım geçirir ve onu doğru bir 430 Ω'luk referans direnciyle karşılaştırır, sonra oranı SPI üzerinden 15 bitlik bir sayı olarak gönderir. Bu, −200'den 550 °C'ye kadar derecenin küçük bir kesrine kadar doğrudur.

Kartta VIN, GND, 3V3 (kendi regülatörünün çıkışı), CLK, SDO, SDI ve CS'nin yanı sıra bir okuma hazır olduğunda düşük olan DRDY vardır. Prob yeşil vidalı klemense iki, üç ya da dört kabloyla girer: hangisi olduğunu kütüphaneye söyleyin. Bir dönüşüm yaklaşık 60 ms sürer. Prob çıkarsa hata kaydı bunu söyler.

Bira yapımı, yemek pişirme, fırınlar ve bilim deneyleri için doğru termometreler için uygundur.
