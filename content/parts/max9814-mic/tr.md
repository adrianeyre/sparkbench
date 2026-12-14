<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX9814 mikrofon modülü**, otomatik kazanç kontrollü (AGC) bir mikrofondur: yüksek seslerde kendi kazancını düşürür, sessiz seslerde yükseltir, böylece çıkış hemen hemen aynı büyüklükte kalır. Bu, sesleri kaydetmek için uygundur, ama yüksek sesi sessizden ayırmakta onu zayıf yapar.

Pinleri AR, OUT, GAIN, VDD (2.7–5.5 V) ve GND'dir. OUT 1.25 V'ta durur ve her iki yöne en çok yaklaşık 1 V sallanır. GAIN en yüksek kazancı ayarlar: açık bırakılırsa 60 dB, GND'ye bağlıysa 50 dB, VDD'ye bağlıysa 40 dB. AR kazancın ne kadar hızlı değiştiğini ayarlar; açık bırakın.

Çalıştır sırasında **Ses düzeyi**'ni (dB) ve **Sesin perdesi**'ni ayarlayın; OUT'u MAX4466'daki gibi bir analog pinde okuyun.
