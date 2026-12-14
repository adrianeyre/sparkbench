<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BME280** adalah stasiun cuaca mungil dalam satu chip. Ia mengukur suhu, kelembapan (berapa banyak uap air di udara, dalam persen), dan tekanan udara, yang juga memberi tahu ketinggianmu di atas permukaan laut.

Bentuknya mirip BMP280 dan punya enam pin yang sama: VCC, GND, SCL, SDA, CSB, dan SDO. Ia hanya bekerja pada 3,3 V. Ia berbicara I2C di 0x76 (0x77 dengan SDO tinggi), atau SPI setelah CSB ditarik rendah. ID chip-nya berbeda dari BMP280, jadi pustaka BMP280 tidak akan menjalankan BME280, dan sebaliknya.

Seperti BMP280, ia mengukur saat kamu memintanya (mode paksa) atau sendiri setiap beberapa saat (mode normal), dan pustaka mengubah angka mentahnya menjadi satuan nyata dengan angka kalibrasi yang tersimpan di chip.
