<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PCF8574**, bir karta I2C üzerinden sekiz pin daha verir, **P0**'dan **P7**'ye. Kart, sekizini birden ayarlamak için bir bayt yazar ve hepsini görmek için bir bayt okur.

0'a ayarlanmış bir pin toprağa sert çeker, bu yüzden beslemeden bağlanmış bir LED'in akımını çekebilir. 1'e ayarlanmış bir pin yalnızca zayıf bir pull-up'tır, bu yüzden toprağa bağlı bir düğme onu düşüğe çekebilir ve kart onu giriş olarak okur. Bu yüzden her pin 1 ile başlar ve bu yüzden üzerindeki LED'ler pin 0 olduğunda yanar.

**A0**, **A1** ve **A2** adresini 0x20 ile 0x27 arasında belirler, böylece sekizi bir hattı paylaşabilir. Bir giriş değiştiğinde **INT**, kart pinleri okuyana kadar düşer. 2,5 V ile 6 V arasında çalışır.

Çoğu karakter LCD'nin arkasındaki arka paketteki çiptir ve ek düğmeler, LED'ler ve tuş takımları için kullanılır.
