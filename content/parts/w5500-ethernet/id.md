<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul W5500** memberi papan **Ethernet** berkabel. Chip W5500 mengerjakan sendiri tugas jaringan yang sulit; papan berbicara dengannya lewat **SPI** (SCK, MOSI, MISO, dan pemilih chip **SCS**), jadi setiap modul di bus butuh Pin CS sendiri. Di sini kabelnya menghubungkannya ke **jaringan pura-pura**, tempat Program bisa meminta alamat dan mengirim permintaan web yang tidak pernah keluar dari browser-mu.

Chip-nya bekerja dengan **3,3 V**: beri daya dari pin **3.3V**, atau dari **5V**, yang diturunkan oleh regulatornya sendiri. Jangan pernah memberi 5 V ke pin 3.3V. Pin sinyalnya aman dengan papan 5 V. Modul ini menarik sekitar 100 mA, lebih banyak daripada banyak komponen lain.

Pakai Stimulus **Kabel Ethernet tercolok** untuk mencabut kabelnya: sambungan putus dan permintaan gagal. Cocok untuk stasiun cuaca, pencatat data, dan pengendali rumah yang tersambung ke router.
