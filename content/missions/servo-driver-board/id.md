## title

Servo pada papan driver

## summary

PCA9685 membuat pulsa untuk hingga 16 servo hanya dari dua kabel I2C. Tambahkan satu, lalu servo kontinu.

## complete

Papan hanya berbicara dengan PCA9685 lewat dua kabel. PCA9685 lalu membuat pulsa servo sendiri. Servo biasa menuju sudut yang dikatakan pulsanya. Servo kontinu memakai pulsa yang sama sebagai kecepatan: 1,5 ms menghentikannya, lebih panjang berputar ke satu arah, lebih pendek berputar ke arah lain.

## step:add-driver

Tambahkan **driver PCA9685**. Pin SDA dan SCL-nya ke pin A4 dan A5 papan. VCC-nya ke 5V papan dan GND-nya ke kabel hitam. Pin V+-nya ke kabel merah: servo mengambil dayanya dari V+. Pin PWM0-nya ke kaki sinyal servo.

## step:add-wheel

Tambahkan **servo kontinu**. Kaki sinyalnya ke pin **PWM1** driver. Kaki merahnya ke kabel merah dan kaki gelapnya ke kabel hitam. Tekan **Jalankan**: servo berayun, dan roda berputar, lalu berhenti.

## hint:needs-driver

Seret **driver PCA9685** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:sda-not-on-pin

SDA driver harus satu kolom dengan pin A4 papan.

## hint:scl-not-on-pin

SCL driver harus satu kolom dengan pin A5 papan.

## hint:vplus-not-to-plus

V+ driver harus satu kolom dengan kabel merah.

## hint:pwm0-not-on-servo

PWM0 driver harus satu kolom dengan kaki sinyal servo.

## hint:needs-wheel

Seret **servo kontinu** dari laci **Komponen**.

## hint:signal-not-on-pwm1

Kaki sinyal roda harus satu kolom dengan PWM1 driver.

## hint:wheel-not-to-plus

Kaki daya roda harus satu kolom dengan kabel merah.

## hint:wheel-current

Servo kontinu belum menarik arus yang tepat.

## hint:wheel-still

Roda tidak berputar. Periksa ketiga kakinya: sinyal ke PWM1, daya ke merah, ground ke hitam.

## deeper:two-wires

I2C adalah cara chip berbicara lewat dua kabel, SDA untuk data dan SCL untuk jam. PCA9685 mendengarkan pada sebuah alamat, di sini 0x40. Papan memberi tahu lebar pulsa yang harus dibuat pada tiap dari 16 salurannya. Ini membebaskan pin milik papan sendiri.

## deeper:continuous-servo

Di dalam servo kontinu, umpan balik ke posisinya sudah diputus. Ia tidak bisa menemukan sudut. Jadi pulsa menentukan kecepatan: 1,5 ms berarti berhenti, 2 ms kecepatan penuh ke satu arah, dan 1 ms kecepatan penuh ke arah lain.
