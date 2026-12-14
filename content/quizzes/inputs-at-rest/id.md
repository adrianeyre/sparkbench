## title

Apa yang dibaca setiap masukan saat diam?

## summary

Keypad dan modul masukan menarik kabel ke satu arah saat ditekan. Sebutkan apa yang dibaca masing-masing saat diam.

## question:keypad-1x4-rest

Keypad 1×4 punya kabel COM di −. Tombol 1 punya pull-up 10 kΩ ke catu 5 V. Tidak ada tombol yang ditekan. Berapa tegangan di K1?

## explain:keypad-1x4-rest

Tanpa tombol yang ditekan, tidak ada yang menyambungkan K1 ke −. Pull-up menahannya di 5 V. Tombol yang ditekan akan menariknya ke 0 V.

## question:keypad-4x4-rest

Keypad 4×4 punya baris 1 yang ditarik naik ke 5 V oleh resistor 10 kΩ. Kolom 1 ada di −. Tidak ada tombol yang ditekan. Berapa tegangan di R1?

## explain:keypad-4x4-rest

Setiap tombol adalah sakelar antara sebuah baris dan sebuah kolom. Tanpa yang ditekan, baris 1 tidak tersambung ke kolom 1. Pull-up menahan R1 di 5 V.

## question:keypad-3x4-rest

Keypad 3×4 punya baris 2 yang ditarik naik ke 5 V oleh resistor 10 kΩ. Kolom 3 ada di −. Tidak ada tombol yang ditekan. Berapa tegangan di R2?

## explain:keypad-3x4-rest

Sebuah tombol menyambungkan barisnya ke kolomnya hanya saat ditekan. Saat diam, pull-up menahan R2 di 5 V. Menekan tombol 6 akan menariknya ke 0 V.

## question:nav-rest

Sakelar 5 arah punya COM di −. Pin UP-nya punya pull-up 10 kΩ ke 5 V. Tidak ada yang mendorongnya. Berapa tegangan di UP?

## explain:nav-rest

Mendorong UP menyambungkan pinnya ke COM, yang ada di 0 V. Tidak ada yang mendorong, jadi pull-up menahan pin di 5 V.

## question:joystick-centre

Modul joystick ada pada catu 5 V, dengan tuasnya di tengah. Berapa tegangan di VRx?

## explain:joystick-centre

Setiap sumbu adalah potensiometer dengan tuas pada wiper-nya. Di tengah, wiper berada setengah jalan, jadi VRx adalah setengah dari 5 V: 2,5 V.

## question:ad-keypad-rest

Keypad AD ada pada catu 5 V. Tidak ada tombol yang ditekan. Berapa tegangan di OUT?

## explain:ad-keypad-rest

OUT ditarik naik ke catu lewat 2 kΩ. Tanpa tombol yang ditekan, tidak ada yang menariknya turun, jadi OUT berada di 5 V. Setiap tombol akan menariknya ke tegangan yang lebih rendah miliknya sendiri.

## question:encoder-rest

Rotary encoder ada pada catu 5 V. Knopnya diam. Berapa tegangan di pin CLK-nya?

## explain:encoder-rest

Encoder punya pull-up 10 kΩ pada CLK. Selama knop diam, tidak ada yang menarik CLK turun, jadi terbaca 5 V.
