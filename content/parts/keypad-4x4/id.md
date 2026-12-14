<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Keypad membran 4×4** adalah lembaran tipis yang lentur dengan 16 tombol: angka 0 sampai 9, huruf A sampai D, *, dan #. Ekor pita berakhir pada koneksi 8 jalur, R1 sampai R4 lalu C1 sampai C4.

Tombol-tombolnya berada di tempat 4 jalur baris bersilangan dengan 4 jalur kolom. Menekan sebuah tombol menghubungkan barisnya ke kolomnya. Tidak ada chip di dalamnya, jadi program menemukan tombol dengan **pemindaian**. Ia menarik satu kolom RENDAH sekali waktu dan membaca baris mana yang ikut RENDAH. Pustaka Keypad melakukannya untukmu.

Tekan tiga tombol yang membentuk tiga sudut sebuah persegi, dan sudut keempat bisa tampak ikut tertekan. Ini disebut **ghosting**. Keypad sungguhan melakukannya, dan yang ini juga.

Di Meja Kerja, tekan sebuah tombol saat simulasi berjalan untuk menahannya.
