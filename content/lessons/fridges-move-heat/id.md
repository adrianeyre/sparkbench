## title

Cara kulkas memindahkan panas

## summary

Kulkas memompa panas keluar dari lemarinya. Termostatnya menjaga pompa berjalan selama bagian dalam terlalu hangat.

## overview

Kulkas tidak membuat dingin. Kulkas **memindahkan panas**. Sebuah pompa, **kompresor**, mendorong gas khusus berputar dalam lingkaran pipa.

Di dalam kulkas, gas memuai dan menjadi dingin, jadi menyerap panas. Di luar, di bagian belakang, kompresor memampatkannya dan gas menjadi panas, jadi melepaskan panas. Itu sebabnya bagian belakang kulkas terasa hangat.

**AC** adalah mesin yang sama: memindahkan panas dari kamarmu ke luar.

Termostat kulkas bekerja kebalikan dari termostat pemanas. Ia menutup saat **terlalu hangat**, sehingga kompresor berjalan, dan membuka saat sudah cukup dingin.

## components

- **Listrik PLN**: 230 V arus bolak-balik.
- **Termostat**: **Fungsi**-nya **Jaga tetap dingin**, diatur ke 4 °C. **Suhu**-nya adalah udara di dalam kulkas.
- **Lampu**: menyala selama kompresor seharusnya berjalan.

## circuit

Tekan **Jalankan**. Kulkas masih bersuhu ruang, jadi termostat tertutup dan lampu menyala: kompresor berjalan.

Pilih termostat lalu geser **Suhu**-nya ke bawah sampai 2 °C. Kontak membuka dan lampu padam: kompresor berhenti. Geser ke atas sampai 6 °C dan kompresor jalan lagi.

## maths

Termostat menyalakan kompresor pada:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

dan menghentikannya pada:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Kulkas adalah pompa kalor. Memindahkan panas memakan energi lebih sedikit daripada membuatnya: pompa kalor yang baik memindahkan 3 atau 4 joule panas untuk setiap joule listrik. Dibalik, mesin yang sama bisa menghangatkan rumah dengan mengambil panas dari udara dingin atau tanah di luar. Perbandingan itu disebut COP, koefisien kinerja.
