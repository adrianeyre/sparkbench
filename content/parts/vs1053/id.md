<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VS1053** adalah dekoder MP3 dalam satu chip. Ia mengambil byte-byte file MP3 (atau WAV, Ogg, atau MIDI), mengubahnya kembali menjadi musik, dan memutarnya di soket headphone-nya, jadi papan hanya perlu meneruskan file-nya. Modul ini juga punya slot **kartu microSD**, jadi file-filenya tersimpan di kartu. Di Meja Kerja, kartunya berisi empat lagu, track001.mp3 sampai track004.mp3: bunyi ding-dong, pesan lisan, lonceng Westminster, dan sebuah lagu.

Ia berbicara dengan papan lewat SPI, dengan tiga pin pemilih chip: **XCS** untuk register perintahnya (volume, mode, status), **XDCS** untuk data musik, dan **SDCS** untuk kartu. **DREQ** menjadi HIGH saat ia siap menerima data lagi, dan **XRST** LOW mereset-nya. Header-nya berisi VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ, dan XRST, dan ia bekerja pada 3,3 sampai 5 V.

Cocok untuk pemutar musik, bel pintu yang bisa bicara, dan efek suara. Program memakai library **Adafruit_VS1053** di C atau driver **vs1053_syn** di MicroPython: mulai, atur volumenya, lalu putar file berdasarkan namanya.
