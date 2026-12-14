<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HX711** adalah penguat dan konverter yang dibuat untuk load cell. Keluaran load cell sangat kecil, sekitar seperseribu dari catunya pada beban penuh, jadi HX711 menguatkannya 128 kali dan mengubahnya menjadi angka 24 bit.

Ia berbicara dengan papan lewat dua kabelnya sendiri, bukan I2C: papan mengirim pulsa pada **SCK** dan membaca setiap bit pada **DT**. Kanal A (A+ dan A−) membaca dengan penguatan 128 atau 64, kanal B (B+ dan B−) dengan 32. Ia melakukan 10 pembacaan per detik. **E+** dan **E−** memberi daya pada jembatan load cell.

Ini inti dari timbangan dapur, timbangan koper, dan timbangan sarang lebah.
