<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ESP32-S3 kartı**, ESP32-S3-WROOM-1 modülü etrafında kurulmuş hızlı bir mikrodenetleyici kartıdır. Wi-Fi ve Bluetooth'u, 20 analog girişli 44 pini ve her GPIO pininde PWM'i vardır. 3,3 V ile çalışır, bu yüzden 5 V sinyalleri doğrudan pinlerine bağlamayın.

İki USB-C soketi vardır: biri yükleme ve Seri monitör için bir USB-seri çipinden geçer, diğeri doğrudan çipin kendi USB'sine gider. GPIO 48 üzerindeki RGB LED adreslenebilir bir LED'dir: rengini NeoPixel koduyla ayarlarsınız.

Geniştir, bu yüzden bir breadboard'un çoğu sırasını kaplar. Çok giriş gereken Wi-Fi aletleri için kullanın; C veya MicroPython ile programlanır.
