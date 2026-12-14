<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Penerima 433 MHz** adalah separuh pendengar dari sambungan radio 433 MHz. Saat pemancar 433 MHz pada frekuensi yang sama mengirim, penerima menyalin pulsanya ke Pin DATA-nya, jadi papan penerima melihat HIGH dan LOW yang sama dengan yang dibuat papan pengirim.

Bentuknya papan hijau panjang dengan empat Pin: VCC, DATA, DATA, dan GND (kedua Pin DATA tersambung). Ia butuh 5 V: di bawah sekitar 4,5 V ia tidak mendengar apa pun. Kumparan hijaunya dengan inti kuningan menyetelnya, dan chip LM358-nya mengubah sinyal radio yang lemah menjadi level logika yang bersih. Kabel 17 cm di lubang ANT membantu.

Saat tidak ada yang mengirim, penerima menaikkan penguatannya sampai penuh dan DATA berceloteh dengan derau acak. Karena itulah Program memakai library RadioHead (`RH_ASK`): ia menunggu pola awal, menguraikan pesan, dan memeriksa jumlahnya, jadi derau diabaikan. Pengirim dan penerima harus memakai kecepatan yang sama, misalnya 2000 bit per detik. Cocok untuk bel pintu, remot, dan suar sensor.
