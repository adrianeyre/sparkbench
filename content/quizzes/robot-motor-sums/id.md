## title

Hitungan motor robot

## summary

Paket baterai berisi empat sel AA menggerakkan motor roda robot. Hitung apa yang diterima motor dan LED statusnya.

## question:motor-voltage

Paket berisi empat sel 1,5 V memberi daya ke kedua motor roda lewat saklar, secara berdampingan (paralel). Berapa tegangan yang sampai ke terminal L+ motor kiri?

## explain:motor-voltage

Empat sel secara seri menghasilkan 4 × 1,5 V = 6 V. Secara berdampingan, setiap motor mendapat seluruh 6 V, dikurangi sedikit yang hilang di dalam paket.

## question:motors-in-series

Sekarang kedua motor dipasang seri pada paket 6 V: L− tersambung ke R+. Berapa tegangan di titik antara keduanya?

## explain:motors-in-series

Dua motor yang sama dalam seri membagi tegangan sama rata, seperti dua resistor yang sama. Masing-masing mengambil 3 V, jadi titik di antaranya berada pada 3 V.

## question:red-status-led

LED status merah (sekitar 2 V) dan resistor 470 Ω dipasang pada catu 6 V. Berapa arus yang diambil LED?

## explain:red-status-led

Resistor mengambil 6 V − 2 V = 4 V. Maka 4 V ÷ 470 Ω ≈ 8,5 mA.

## question:green-status-led

Ganti dengan LED status hijau (sekitar 2,1 V) dan resistor 330 Ω. Berapa arus yang diambil sekarang?

## explain:green-status-led

Resistor mengambil 6 V − 2,1 V = 3,9 V. Maka 3,9 V ÷ 330 Ω ≈ 12 mA.
