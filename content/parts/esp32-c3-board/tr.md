<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ESP32-C3 tarzı kart**, ESP32-C3 çipi çevresinde yapılmış minicik bir 3.3 V kartıdır. Daha büyük ESP32'den farklı olarak tek bir RISC-V işlemci çekirdeği, Wi-Fi ve Bluetooth LE ile kendi USB'si vardır; bir ucunda küçük seramik bir anten bulunur.

13 GPIO pini vardır ve GPIO 0'dan 4'e kadarı analog voltaj okuyabilir. BOOT düğmesi GPIO 9'a bağlıdır, bu yüzden Programınız onu bir düğme olarak okuyabilir (basılıyken LOW). Mavi LED'i GPIO 8'dedir ve o pin LOW olduğunda yanar. 5 V'luk sinyalleri pinlerinden uzak tutun.

C ya da MicroPython ile, ağa mesaj gönderen bir kapı zili düğmesi gibi küçük Wi-Fi aletleri için kullanın. Sparkbench'te ağ, tarayıcınızın içinde bir oyun ağıdır.
