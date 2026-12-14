<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul MAX485** mengubah port serial papan menjadi **RS-485**: satu pasang kabel terpilin, A dan B, yang bisa membawa byte sampai ratusan meter ke banyak papan. Modul ini half duplex, jadi hanya satu modul yang boleh berbicara pada satu waktu. Naikkan **DE** (pengaktif pemancar) ke HIGH untuk berbicara dan tarik **RE** ke LOW untuk mendengar; kebanyakan orang menyambungkan DE dan RE ke satu Pin papan, HIGH saat mengirim dan LOW di waktu lainnya. Tunggu sampai byte selesai terkirim (`Serial.flush()`) sebelum menurunkan DE, atau bagian akhir pesan akan hilang.

**DI** menerima TX papan dan **RO** memberikan apa yang didengarnya ke RX papan. Sambungkan **A** setiap modul ke A dan **B** ke B: kalau tertukar, tidak ada yang sampai. Bus yang panjang butuh **terminator 120 Ω** di antara A dan B di setiap ujungnya. Modul ini sudah punya satu yang terpasang; matikan **Terminator 120 Ω terpasang** pada modul mana pun yang ada di tengah bus.

Modul ini bekerja dengan **5 V**; DI-nya bisa membaca TX papan 3,3 V dengan baik. Cocok untuk sambungan serial jarak jauh antarpapan, sensor Modbus, dan mesin di pabrik dan rumah kaca.
