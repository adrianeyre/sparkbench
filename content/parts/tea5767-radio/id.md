<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul TEA5767** adalah **radio FM** yang disetel papan lewat **I2C**, pada alamat **0x60**. Untuk menyetelnya, Program menulis **5 byte** berisi frekuensi (sebagai angka PLL) dan pengaturan seperti bisu dan mono; tidak ada register yang perlu ditunjuk. Dengan membaca balik 5 byte, Program tahu apakah radio sudah tersetel, berapa **level sinyal** (0–15), dan apakah stasiunnya **stereo**.

Di sini radio ini mendengar beberapa stasiun pura-pura di pita FM, 87,5–108 MHz. Setel di dekat salah satunya dan levelnya langsung naik; di antara stasiun hanya ada desis lemah. Pencarian menemukan stasiun berikutnya dengan sendirinya.

Modul ini bekerja dengan **3,3 V atau 5 V**, dengan penguat headphone dan soket antena di papannya. Cocok untuk radio meja dan penerima dengan layar dan tombol untuk menyetel.
