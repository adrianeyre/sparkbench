<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADS1115** adalah pengubah analog-ke-digital dengan hasil 16 bit. Ia mengukur salah satu dari empat masukannya, **A0** sampai **A3**, terhadap ground, atau satu masukan terhadap masukan lain, lalu mengirim hasilnya ke papan lewat I2C.

Pengaturan gain memilih skala penuh, dari ±6,144 V sampai ±0,256 V, sehingga tegangan kecil bisa diukur dengan teliti. Masukan tidak pernah boleh melebihi suplai atau turun di bawah ground, berapa pun gain-nya. Ia mengonversi 8 sampai 860 kali per detik: makin lambat, makin sedikit noise.

**ADDR** menentukan alamatnya: dibiarkan terbuka atau ke GND untuk 0x48, ke VDD untuk 0x49, ke SDA untuk 0x4A, dan ke SCL untuk 0x4B. **ALRT** bisa memberi tanda saat pembacaan siap atau melewati batas. Modul ini punya pull-up sendiri di SDA dan SCL. Ia bekerja dari 2 V sampai 5,5 V.

Dipakai untuk pembacaan presisi dari sensor, baterai, dan jembatan, serta untuk memberi masukan analog pada papan yang tidak punya.
