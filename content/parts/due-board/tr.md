<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Due tarzı kart**, 84 MHz'de çalışan 32 bitlik bir ARM çipi olan SAM3X8E çevresinde yapılmış büyük ve hızlı bir karttır. Mega tarzı kartla aynı pin düzenine sahiptir, ama **3.3 V** ile çalışır: bir pindeki 5 V'luk sinyal ona zarar verir.

A0'dan A11'e 12 analog girişi ve iki **DAC** pini, DAC0 ve DAC1 vardır. Bir DAC (dijitalden analoğa dönüştürücü) PWM darbesi değil, gerçek ve sabit bir voltaj verir: bir DAC pininde analogWrite, yaklaşık 0.55 V ile 2.75 V arasında bir düzey ayarlar.

Doğal USB portu, onun bir klavye ya da fare gibi davranmasını sağlar. USB'den ya da VIN'e 7–12 V vererek besleyin.
