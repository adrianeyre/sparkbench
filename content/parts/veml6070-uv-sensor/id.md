<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Sensor UV** mengukur cahaya ultraviolet, bagian sinar matahari yang menyebabkan kulit terbakar. Yang ini adalah papan kecil dengan chip VEML6070, yang menghitung cahaya UV yang jatuh pada jendela mungilnya dan memberikan hitungan sebagai angka. Hitungan yang lebih tinggi berarti indeks UV yang lebih tinggi.

Pin-nya VIN, GND, SCL, SDA, dan ACK. Ia berbicara lewat I2C, memakai alamat 0x38 dan 0x39. Papan ini tidak punya resistor pull-up, jadi SDA dan SCL masing-masing butuh resistor ke catu (4,7 kΩ lazim). Waktu integrasi, yang diatur oleh perintah dari papan, adalah berapa lama chip menghitung untuk setiap pembacaan: waktu lebih lama memberi pembacaan lebih besar dan lebih peka, tetapi datang lebih lambat. ACK adalah keluaran peringatan yang boleh dibiarkan tidak terhubung.

Dipakai di stasiun cuaca dan pengukur UV yang bisa dikenakan, untuk memperingatkan saat waktunya mencari tempat teduh.
