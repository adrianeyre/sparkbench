<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Komputer papan tunggal ala Pi** adalah komputer kecil tetapi lengkap, dibuat di sekitar chip BCM2711. Di sini ia menjalankan satu program Python setelah proses start singkat.

Ia diletakkan di samping breadboard. Pin header-nya bekerja pada 3,3 V dan memakai nomor BCM, jadi GPIO 17 adalah LED(17) di kode. Ia juga punya soket USB yang bisa disambung ke soket papan lain.

Pakai untuk menjalankan Python yang menggerakkan LED, tombol, dan motor dengan pustaka gpiozero, dan untuk berbicara dengan papan mikrokontroler lewat USB memakai serial.
