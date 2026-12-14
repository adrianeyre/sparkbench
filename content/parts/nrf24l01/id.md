<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**nRF24L01** adalah radio 2,4 GHz kecil. Ia mengirim pesan pendek, sampai 32 byte masing-masing, ke modul nRF24L01 lain di seberang ruangan. Papan mengaturnya dan memberinya pesan lewat SPI (CE, CSN, SCK, MOSI, dan MISO). Pin IRQ-nya menjadi LOW saat pesan tiba atau pengiriman selesai.

Dua radio hanya saling mendengar saat mereka sepakat soal semuanya: kanal yang sama (0 sampai 125), kecepatan data yang sama (250 kbps, 1 Mbps, atau 2 Mbps), ukuran muatan yang sama, dan alamat lima byte yang ditulis pengirim dan yang pipa bacanya dibuka penerima. Penerima harus mendengarkan. Saat pesan sampai, penerima mengirim balik tanda terima, jadi pengirim tahu pesannya tiba.

Ia hanya bekerja pada 3,3 V: 5 V merusaknya, meski pin sinyalnya menerima level papan 5 V. Saat mengirim, ia menarik arus dalam semburan singkat, jadi pasang kapasitor 10 µF di antara VCC dan GND tepat di modul. Tanpanya, radio mereset atau menjatuhkan pesan. Header 2×4-nya tidak muat di breadboard, jadi ia diletakkan di Meja Kerja dan kamu menyambungkan kabel ke pinnya.
