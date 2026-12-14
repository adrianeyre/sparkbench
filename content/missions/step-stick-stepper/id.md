## title

Gerakkan NEMA 17 langkah demi langkah

## summary

Driver step-stick mengubah dua sinyal sederhana, STEP dan DIR, menjadi arus kumparan yang dibutuhkan motor stepper NEMA 17.

## complete

NEMA 17-mu berputar dua putaran ke satu arah, lalu dua putaran kembali, makin cepat dan melambat. Setiap pulsa pada STEP adalah satu langkah. DIR menentukan arahnya. Driver A4988 dan DRV8825 disebut step-stick, dan keduanya melakukan tugas yang sama. Papan tidak pernah perlu menyakelar arus kumparan yang besar itu sendiri.

## step:add-driver

Tambahkan **driver step-stick**. **A4988** adalah awal yang bagus; **DRV8825** juga bisa. Pin STEP dan DIR-nya ke pin 3 dan 4 papan. Pin VMOT-nya ke dekat kabel merah dan pin GND-nya ke dekat kabel hitam. Pada A4988, sambungkan RST dan SLP, lalu letakkan VDD di dekat 5 V papan.

## step:add-motor

Tambahkan **Motor stepper NEMA 17**. Keempat kabelnya ke pin kumparan driver: 1A dan 1B untuk kumparan pertama, 2A dan 2B untuk kumparan kedua. Tekan **Jalankan**: motor berputar dua putaran, lalu dua putaran kembali.

## hint:needs-driver

Seret **driver step-stick**, seperti A4988, dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:step-not-on-pin

STEP driver harus satu kolom dengan pin 3 papan.

## hint:dir-not-on-pin

DIR driver harus satu kolom dengan pin 4 papan.

## hint:vmot-not-to-plus

VMOT driver harus satu kolom dengan kabel merah.

## hint:gnd-not-to-minus

GND driver harus satu kolom dengan kabel hitam.

## hint:needs-motor

Seret **Motor stepper NEMA 17** dari laci **Komponen**.

## hint:motor-current

Motor belum mendapat arus yang tepat.

## hint:motor-still

Tidak ada arus yang sampai ke kumparan motor. Periksa bahwa kabelnya bertemu 1A, 1B, 2A, dan 2B, dan bahwa driver mendapat daya.

## hint:program-silent

Program belum selesai dengan gerakannya. Jika motor diam, mungkin driver tidak mendapat daya pada VDD, atau RST dan SLP belum tersambung.

## deeper:microsteps

NEMA 17 membutuhkan 200 langkah penuh untuk satu putaran. Driver juga bisa membagi setiap langkah menjadi setengah, seperempat, dan yang lebih kecil. Pin MS yang memilih ini. Langkah yang lebih kecil membuat motor lebih halus dan lebih senyap.

## deeper:current-limit

Step-stick menahan arus kumparan pada **batas arus** yang kamu atur, supaya kumparan tidak terbakar. Catu motor sendiri sebesar 12 V jauh lebih besar daripada yang dibutuhkan kumparannya. Driver memotongnya menjadi pulsa yang memberi arus yang pas.
