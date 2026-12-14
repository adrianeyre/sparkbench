<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**D1 mini tarzı kart**, yaklaşık bir pul büyüklüğünde küçük bir ESP8266 Wi-Fi kartıdır. Wi-Fi çipi ve flash belleği, doğrudan kartın üzerindeki metal bir kutunun altındadır. 3.3 V ile çalışır; D0'dan D8'e pinleri, bir analog girişi (A0) ve devrenizin geri kalanı için 5 V ve 3.3 V pinleri vardır.

Mavi LED'i D4'tedir ve o pin LOW olduğunda yanar. Onu C ya da MicroPython ile programlarsınız. Pil tasarrufu için derin uykuya geçebilir, ama yalnızca D0'ı RST'ye bağlarsanız yeniden uyanır: uyku bitince D0 LOW darbe verir ve kartı sıfırlar.

Uyanan, bir okuma gönderen ve yeniden uyuyan Wi-Fi algılayıcıları için kullanın. Sparkbench'te ağ, tarayıcınızın içinde bir oyun ağıdır.
