<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul MCP2515** menghubungkan papan ke **bus CAN**, jaringan yang dipakai mobil dan mesin. Pengendali MCP2515 berbicara dengan papan lewat **SPI** (SCK, SI, SO, CS, dan INT), dan transceiver TJA1050 menggerakkan pasangan kabel bus, **CANH** dan **CANL**, di terminal sekrup.

Setiap pesan punya pengenal, dan saat dua node berbicara bersamaan, pengenal yang lebih kecil menang tanpa merusak pesan mana pun. Semua node lain memberi tanda terima untuk pesan yang benar, jadi node yang sendirian di bus tidak mendapat jawaban.

Modul ini punya **kristal 8 MHz** (ada juga yang 16 MHz). Program harus menyebut kristal yang sama (`MCP_8MHZ`), atau laju bitnya jadi salah dan tidak ada node lain yang mengerti. Setiap node di satu bus butuh laju bit yang sama. Pasang **terminator 120 Ω** di antara CANH dan CANL di setiap ujung bus: **jumper J1** memasang satu, yaitu pengaturan **Terminator 120 Ω terpasang** di sini. Sambungkan CANH ke CANH dan CANL ke CANL.

Modul ini butuh **5 V** untuk transceiver-nya. Cocok untuk diagnosis mobil, robot, dan mesin yang pengendalinya berbagi satu pasang kabel.
