## title

Usap sensor gerakan

## summary

APDS-9960 melihat tangan yang mengusap lewat. Papan mengubah setiap usapan menjadi LED yang menyala.

## complete

Sensor gerakanmu berfungsi. APDS-9960 punya empat sensor cahaya kecil yang melihat tangan lewat. Papan menanyakan lewat I2C ke arah mana tangan bergerak, mencetak jawabannya, dan menyalakan LED itu. Ia berjalan pada 3,3 V, jadi VCC-nya tersambung ke Pin 3V3 papan.

## step:add-sensor

Tambahkan **sensor gerakan APDS-9960**. VCC-nya ke Pin **3V3** papan, **bukan** Pin 5V, yang bisa merusaknya. GND-nya ke dekat kabel hitam, SDA-nya ke **A4**, dan SCL-nya ke **A5**.

## step:swipe-left

Tekan **Jalankan**. Pilih sensor dan tekan **Usap ke kiri**. Papan mencetak Left dan LED kuning menyala.

## tip:swipe-left

Tekan **Jalankan**, lalu pilih sensor dan tekan **Usap ke kiri**.

## hint:needs-sensor

Seret **sensor gerakan APDS-9960** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:vcc-not-to-3v3

VCC sensor harus satu kolom dengan Pin **3V3** papan.

## hint:gnd-not-to-minus

GND sensor harus satu kolom dengan kabel hitam.

## hint:sda-not-on-a4

SDA sensor harus satu kolom dengan Pin **A4** papan.

## hint:scl-not-on-a5

SCL sensor harus satu kolom dengan Pin **A5** papan.

## hint:no-swipe

Papan belum melihat usapan. Tekan **Jalankan**, lalu tekan **Usap ke kiri**.

## hint:left-lit

Arus LED kuning belum tepat.

## hint:no-swipe-seen

LED kuning gelap. Tekan **Jalankan**, pilih sensor, dan tekan **Usap ke kiri**.

## deeper:more-than-gestures

APDS-9960 punya empat tugas. Ia membaca gerakan, seberapa dekat tangan, warna di depannya, dan cahaya ruangan. Masing-masing adalah Stimulus terpisah pada komponen. Misi ini hanya memakai gerakan.
