<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATmega328P**, Arduino Uno'daki mikrodenetleyicidir, burada 28 pinli bir çipte tek başınadır. Aynı D0–D13 ve A0–A5 Pin numaralarını kullanarak C ya da Python'da aynı Programları çalıştırır.

Breadboard'da ona Uno'nun kartının verdiklerini sizin vermeniz gerekir: VCC (Pin 7) ve AVCC (Pin 20) üzerinde 5 V, Pin 8 ve 22 üzerinde GND ve RESET'ten (Pin 1) 5 V'a 10 kΩ'luk bir pull-up.

**Saat** Ayarı, başka hiçbir şeye ihtiyaç duymayan **Dahili 8 MHz** ya da **Harici kristal** olur: o zaman XTAL1 ve XTAL2 (Pin 9 ve 10) arasında 16 MHz'lik bir kristal ve her birinden GND'ye 22 pF'lik bir kondansatör gerekir.
