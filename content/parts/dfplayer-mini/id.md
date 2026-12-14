<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DFPlayer Mini** adalah pemutar MP3 mungil. Ia memutar trek bernomor dari kartu microSD dan punya penguat 3 W di dalamnya, jadi speaker kecil bisa langsung dipasang di antara SPK_1 dan SPK_2. Papan mengendalikannya lewat serial pada 9600 baud, dengan perintah 10 byte seperti "putar trek 3" atau "volume 20". Pemutar menjawab, misalnya saat trek selesai. BUSY bernilai LOW selagi trek diputar.

Di sini, kartu menyimpan nada-nada aplikasi sebagai trek 1, 2, 3, dan seterusnya, dan semuanya diputar sebagai nada gelombang persegi lewat speaker. Hapus centang **Kartu microSD terpasang** di Pengaturannya untuk melihat apa yang dilakukan Program saat kartu tidak ada. IO_1 dan IO_2 melompat ke trek sebelumnya dan berikutnya saat kamu menyambungkannya sebentar ke GND.

Ia bekerja dari 3,2 V sampai 5 V. Dengan papan 5 V, pasang resistor 1 kΩ di jalur dari TX papan ke RX pemutar. Tanpanya, pemutar bisa menangkap noise dari papan, yang terdengar sebagai desis.
