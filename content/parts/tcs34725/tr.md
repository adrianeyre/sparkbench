<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS34725**, bir renk sensörüdür. Minik penceresinin arkasında kırmızı, yeşil ve mavi filtreli fotodiyotlar ve filtresiz (şeffaf) bir tane vardır. Her birinin aldığı ışığı sayar ve dört sayıyı I2C üzerinden 0x29 adresinde bir karta gönderir.

Sensörün yanında beyaz bir LED olan küçük bir kartın üzerindedir. LED, önüne tuttuğunuz şeyi aydınlatır, böylece renkler karanlık bir kutuda da aynı okunur; kapatmak için LED pinini düşüğe çekin. Kazancı (1×, 4×, 16× ya da 60×) ve ne kadar süre ışık topladığını (2,4 ms ile 614 ms arası) ayarlayabilirsiniz. INT pini, ışık ayarladığınız aralığın dışına çıktığında düşüğe gidebilir.

Renk ayıklayıcılar, renk eşleştirme oyunları ve bir kartın rengini kopyalayan lambalar için uygundur.
