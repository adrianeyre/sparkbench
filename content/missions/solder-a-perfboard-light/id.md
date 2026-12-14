## title

Solder lampu di perfboard

## summary

Perfboard tidak punya sambungan tersembunyi. Solder resistor dan LED di atasnya, sambungkan Pad-nya, dan nyalakan LED.

## complete

LED-mu menyala. Di perfboard, tidak ada yang tersambung sampai kamu menyambungkannya. Sambungan solder menetapkan setiap kaki ke Pad-nya. Jembatan solder menyambungkan satu Pad ke Pad berikutnya. Arus mengalir dari baterai, melalui resistor dan LED, lalu kembali.

## step:solder-resistor

**Perfboard** adalah papan berisi Pad tembaga. Tidak seperti breadboard, tidak ada Pad yang tersambung di dalamnya. Kabel merah baterai berakhir di Pad **b1**. Resistor berdiri di Pad **a1** dan **a5**.

Pilih resistor dan tekan **Solder** untuk memasang kedua kakinya. Lalu pilih alat **Jembatan solder** dan klik Pad **b1**, lalu Pad **a1**. Itu menyambungkan kabel merah ke resistor. Tekan **Jembatan solder** lagi untuk berhenti.

## tip:solder-resistor

Pilih resistor, tekan **Solder**, lalu pakai alat **Jembatan solder** untuk menyambungkan Pad b1 ke Pad a1.

## step:join-led

LED berdiri di Pad **a6** dan **a7**. Kaki panjangnya (anoda) ada di **a6**. Pilih LED dan tekan **Solder**. Lalu pakai alat **Jembatan solder** untuk menyambungkan Pad **a5** ke Pad **a6**. Resistor sekarang memberi arus ke LED.

## tip:join-led

Pilih LED, tekan **Solder**, lalu pakai alat **Jembatan solder** untuk menyambungkan Pad a5 ke Pad a6.

## step:close-loop

Tinggal satu kabel: kabel hitam baterai berakhir di Pad **b7**. Pakai alat **Jembatan solder** untuk menyambungkan Pad **a7** ke Pad **b7**. Itu menutup lingkaran.

## tip:close-loop

Pakai alat **Jembatan solder** untuk menyambungkan Pad a7 ke Pad b7.

## step:run-it

Tekan **Jalankan**. LED seharusnya menyala. LED nyaman dengan arus antara 5 dan 20 mA.

## tip:run-it

Tekan **Jalankan**. Jika tidak menyala, periksa setiap kaki sudah disolder.

## hint:resistor-not-joined

Kabel merah harus mencapai resistor. Solder kedua kaki resistor, lalu jembatani Pad b1 ke Pad a1.

## hint:led-not-joined

Resistor dan LED harus tersambung. Solder kaki-kaki LED, lalu jembatani Pad a5 ke Pad a6.

## hint:loop-not-closed

Lingkaran belum tertutup. Jembatani Pad a7 ke Pad b7, dan periksa kaki pendek LED sudah disolder.

## hint:led-current

Arus melalui LED belum berada di rentang aman.

## hint:led-dark

Hampir tidak ada arus yang mengalir. Tekan **Jalankan**, dan periksa setiap kaki sudah disolder.

## hint:too-bright

Terlalu banyak arus mengalir. Pilih resistor dan pilih nilai yang lebih besar, seperti 470 Ω.

## deeper:why-solder

Di breadboard, klip pegas menahan setiap kaki dan menyambungkan lubang dalam satu strip. Itu cepat, tetapi tidak tahan lama. Di perfboard, solder cair adalah lem sekaligus kabel. Sambungan menahan kaki pada Pad-nya selamanya, dan jembatan membawa arus dari satu Pad ke Pad berikutnya.

Solder adalah campuran logam yang meleleh pada panas rendah. Ia mengalir di atas tembaga dan mengeras. Sambungan yang bagus mengilap. Yang kusam dan bergumpal mungkin tidak menghantarkan arus, yang disebut sambungan dingin.
