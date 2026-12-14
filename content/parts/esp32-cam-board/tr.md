<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ESP32-CAM tarzı kart**, üstünde küçük bir kamera olan 3.3 V'luk bir ESP32 Wi-Fi kartıdır. Çalıştır sırasında kameranın önündeki resmi siz seçersiniz ve MicroPython Programınız onu `camera` modülüyle okur; örneğin bir şeyin değiştiğini fark etmek için.

GPIO 4'te çok parlak beyaz bir flaş LED'i ve bir microSD kart yuvası vardır. Kart yuvası GPIO 2, 4 ve 12'den 15'e kadarını kullanır, bu yüzden bir kart kullanılırken bu pinler meşguldür. Kendine ait USB soketi yoktur: gerçek bir kart, U0T ve U0R pinlerine bağlanan bir USB-seri dönüştürücü üzerinden programlanır.

Kamera projeleri için kullanın: biri göründüğünde bir ışığı yakmak ya da Wi-Fi üzerinden bir mesaj göndermek. Sparkbench'te ağ, tarayıcınızın içinde bir oyun ağıdır.
