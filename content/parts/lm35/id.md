<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LM35** adalah sensor suhu dalam kemasan TO-92 berkaki tiga. Keluarannya, **VOUT**, adalah **10 mV untuk setiap derajat Celsius**: 0,25 V pada 25 °C dan 1 V pada 100 °C. Tanpa kalibrasi dan tanpa pustaka: baca dengan `analogRead` lalu kalikan.

Dengan sisi datar menghadapmu, kakinya adalah **+VS**, **VOUT**, dan **GND**. Ia bekerja dari 4 sampai 30 V dan hanya menarik sekitar 60 µA, jadi hampir tidak memanaskan dirinya sendiri. Dengan sambungan sederhana ini ia membaca dari sekitar 2 °C sampai 150 °C.

Pada papan 5 V, setiap langkah ADC 10 bit sekitar 0,5 °C.
