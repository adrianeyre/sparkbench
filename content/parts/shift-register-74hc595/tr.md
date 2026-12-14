<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595**, üç kart pinini sekiz çıkışa çeviren bir kaydırmalı yazmaçtır (shift register). Kart bir baytı bir seferde bir bit olarak gönderir: SER'i yüksek ya da düşük yapar, sonra SRCLK'ya darbe verir ve her darbe her biti bir yer ilerletir. Sekizi de içeri girince RCLK üzerindeki bir darbe onları aynı anda QA'dan QH'ye çıkışlara kopyalar, böylece sonraki bayt girerken LED'ler asla titremez.

16 pinli bir çiptir. VCC ve GND onu 2 ile 6 V arasında besler. Çıkışların çalışması için OĒ düşük olmalı ve SRCLR̄ yüksek olmalıdır, yoksa yazmaç boş tutulur. QH', ucundan düşen bittir: onu ikinci bir 74HC595'in SER'ine bağla, ikisine birlikte saat ver, üç pin on altı çıkışı sürer; daha çok çiple daha fazlasını.

Her çıkış bir dirençle bir LED sürebilir. LED sıraları, 7 bölmeli göstergeler, LED çubuk grafikleri ve röle kartları için uygundur. C'de `shiftOut` bir bayt gönderir; MicroPython'da `sr_74hc595_bitbang` sürücüsü gönderir.
