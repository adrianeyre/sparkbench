<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

Robot Pi dan Mega: otak dan otot

## summary

Biarkan komputer gaya Pi yang memutuskan dan papan gaya Mega yang bertindak: perintah serial dari Pi membuat dua motor berputar.

## complete

Otak berpikir dan otot bergerak. Banyak robot membagi tugas seperti ini: komputer memutuskan, dan papan mikrokontroler menggerakkan motor.

## step:add-driver

Dua papan menunggu di Meja Kerja. **Komputer gaya Pi** adalah otaknya: Program Python-nya mengirim huruf F (maju), lalu S (stop). **Papan gaya Mega** adalah ototnya: Program-nya mengubah setiap huruf menjadi gerakan motor. Pilih masing-masing untuk membacanya.

Motor butuh arus lebih besar daripada yang bisa diberikan pin papan, jadi tambahkan **modul driver motor L298N** dan **baterai** untuk motornya. Sambungkan **+** baterai ke **12V** driver, **−**-nya ke **GND** driver, lalu sambungkan **GND** itu ke **GND** Mega.

## step:control-wires

Sekarang kabel kontrolnya. Sambungkan **D8** Mega ke **IN1** driver, **D9** ke **IN2**, **D10** ke **IN3**, dan **D11** ke **IN4**.

## step:add-motors

Tambahkan dua **motor DC**, satu untuk setiap roda. Sambungkan motor kiri ke **OUT1** dan **OUT2** driver, dan motor kanan ke **OUT3** dan **OUT4**.

## step:usb-link

Terakhir, sambungkan otak ke otot. Kabel dari pin **USB** Pi ke pin **USB** Mega adalah sambungan USB: kabel itu membawa perintah, dan juga memberi daya ke Mega. Di sini kedua kabel bertemu di satu kolom breadboard.

## step:run-it

Tekan **Jalankan**. Pi menyala, lalu mengirim F: kedua motor berputar. Dua detik kemudian Pi mengirim S, dan motor berhenti. Buka **Monitor Serial** Mega untuk melihat setiap perintah yang tiba.

## tip:run-it

Tekan **Jalankan**, tunggu Pi menyala, dan lihat motornya.

## hint:driver-not-powered

Sambungkan **+** baterai ke **12V** driver, dan **−** baterai ke **GND** driver.

## hint:no-common-ground

Sambungkan **GND** driver ke pin **GND** di papan gaya Mega, supaya keduanya sepakat tentang 0 V.

## hint:control-not-wired

Sambungkan **D8**, **D9**, **D10**, dan **D11** Mega ke **IN1**, **IN2**, **IN3**, dan **IN4** driver, dengan urutan itu.

## hint:motors-not-wired

Setiap motor tersambung ke dua output: motor kiri ke **OUT1** dan **OUT2**, motor kanan ke **OUT3** dan **OUT4**. **+** motor masuk ke yang pertama dari setiap pasangan.

## hint:boards-not-linked

Sambungkan pin **USB** Pi dan pin **USB** Mega, lewat kolom breadboard yang sama atau dengan satu kabel.

## hint:no-commands

Belum ada perintah yang sampai ke Mega. Biarkan berjalan: Pi butuh waktu sebentar untuk menyala. Pastikan sambungan USB menghubungkan kedua pin **USB**.

## hint:motors-still

Perintahnya sudah tiba, tetapi motor tidak berputar. Pastikan baterai tersambung ke driver, dan kabel kontrol masuk ke IN1 sampai IN4.

## deeper:why-two

Komputer seperti Pi pandai memutuskan: ia bisa menjalankan Program besar, melihat dengan kamera, atau berbicara dengan internet. Tetapi ia bisa berhenti sebentar untuk mengerjakan tugas lain. Papan mikrokontroler mengerjakan satu tugas kecil, selalu tepat waktu. Jadi Pi yang memutuskan, dan Mega yang menjaga motor tetap bergerak.

## deeper:h-bridge

Setiap separuh driver adalah H-bridge: empat sakelar di sekitar motor. IN1 high dan IN2 low membuat motor berputar ke satu arah. Tukar keduanya dan motor berputar ke arah sebaliknya. Keduanya low, dan motor berhenti.
