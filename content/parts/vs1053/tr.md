<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VS1053**, bir çip üzerinde MP3 çözücüdür. Bir MP3 (ya da WAV, Ogg veya MIDI) dosyasının baytlarını alır, onları yeniden müziğe çevirir ve kulaklık soketinde çalar, böylece kartın yalnızca dosyayı aktarması gerekir. Bu modülde bir **microSD kart** yuvası da vardır, böylece dosyalar kartta durur. Tezgâh'ta kartta dört parça vardır, track001.mp3'ten track004.mp3'e: bir ding-dong, sesli bir mesaj, Westminster çanları ve bir melodi.

Bir kartla SPI üzerinden, üç çip seçme pini ile konuşur: komut kayıtları (ses düzeyi, mod, durum) için **XCS**, müzik verisi için **XDCS** ve kart için **SDCS**. Daha çok veriye hazır olduğunda **DREQ** HIGH olur ve **XRST** LOW onu sıfırlar. Başlık VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ ve XRST'dir; 3.3 ile 5 V arasında çalışır.

Müzik çalarlar, konuşan kapı zilleri ve ses efektleri için uygundur. Bir Program C'de **Adafruit_VS1053** kütüphanesini ya da MicroPython'da **vs1053_syn** sürücüsünü kullanır: onu başlatın, ses düzeyini ayarlayın ve bir dosyayı adıyla çalın.
