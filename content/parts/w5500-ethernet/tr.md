<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**W5500 modülü**, bir karta kablolu **Ethernet** kazandırır. W5500 çipi zor ağ işini kendisi yapar; kart onunla **SPI** üzerinden konuşur (SCK, MOSI, MISO ve çip seçimi **SCS**), bu yüzden hattaki her modülün kendi CS Pinine ihtiyacı vardır. Burada kablosu onu **sanal ağa** bağlar; orada bir Program adres isteyebilir ve tarayıcınızdan hiç çıkmayan web istekleri gönderebilir.

Çip **3.3 V** ile çalışır: onu **3.3V** pininden ya da kendi regülatörünün düşürdüğü **5V**'tan besleyin. 3.3V pinine asla 5 V vermeyin. Sinyal pinleri 5 V'luk bir kartla sorunsuz çalışır. Yaklaşık 100 mA çeker, bu da birçok parçadan fazladır.

Kabloyu çıkarmak için **Ethernet kablosu takılı** Uyarısını kullanın: bağlantı kopar ve istekler başarısız olur. Bir yönlendiriciye bağlı hava istasyonları, veri kaydediciler ve ev denetleyicileri için uygundur.
