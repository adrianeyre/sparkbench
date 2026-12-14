<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y1010** adalah sensor debu optik murah dalam kotak hitam yang berlubang tembus. Di dalamnya, LED inframerah bersinar melintasi lubang dan sensor cahaya yang dipasang miring menangkap cahaya yang dihamburkan debu ke arahnya: makin banyak debu, makin tinggi tegangan Vo.

LED-nya harus dikedipkan: buat LED rendah, tunggu 0,28 ms, baca Vo dengan analogRead, lalu biarkan LED tinggi lagi, kira-kira setiap 10 ms. Vo sekitar 0,9 V di udara bersih dan naik sekitar 0,5 V untuk setiap 0,1 mg/m³ debu. Ia butuh resistor 150 Ω dan kapasitor 220 µF pada catu LED-nya (V-LED), yang sudah ada di papan adaptor biasa.

Cocok untuk alarm debu dan pengendali pembersih udara.
