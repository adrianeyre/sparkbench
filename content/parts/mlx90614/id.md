<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MLX90614** adalah termometer inframerah: ia mengukur suhu benda apa pun yang ditujunya tanpa menyentuhnya, dari −70 sampai 380 °C, dan juga suhunya sendiri (suhu ruangan). Ia melihat lewat jendela kecil di atas kaleng logam bundarnya, dengan sudut pandang sekitar 90°, jadi dekatkan ke benda-benda kecil.

Ia terpasang di papan kecil (sering bertanda GY-906) dengan empat pin: VIN, GND, SCL, dan SDA. Ia berbicara I2C di alamat 0x5A, memakai pesan SMBus dengan byte checksum (PEC) di akhir. Bacaannya siap seperempat detik setelah dinyalakan.

Cocok untuk termometer dahi, memeriksa cangkir atau radiator, dan menemukan titik panas di sebuah rangkaian.
