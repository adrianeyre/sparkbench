## title

Menggerakkan motor

## summary

Sebuah transistor menyalakan motor, dan sebuah dioda menangkap hentakan saat motor berhenti.

## overview

Motor butuh arus jauh lebih besar daripada LED. Saklar kecil atau pin mikrokontroler tidak sanggup membawanya. Jadi sebuah **transistor** mengerjakan bagian yang berat. Arus kecil ke basisnya membuat arus besar mengalir lewat motor.

Motor juga sebuah kumparan kawat. Saat kamu memutus arus, kumparan mendorong balik. Ia membuat lonjakan tegangan yang singkat dan tinggi. Inilah **hentakan**. Hentakan itu bisa merusak transistor.

Sebuah **dioda flyback** mengatasinya. Dioda ini dipasang di kedua ujung motor, dengan arah terbalik. Biasanya ia tidak melakukan apa-apa. Saat hentakan datang, ia memberi arus jalan aman mengitari kumparan.

## components

- **Paket baterai**: 4 × sel AA, sekitar 6 V.
- **Saklar**: pengganti tombol atau pin mikrokontroler. Awalnya mati.
- **Resistor basis**: 2,2 kΩ. Ia membatasi arus basis.
- **Transistor Darlington**: sebuah TIP120. Ia menyalakan motor.
- **Motor DC**: bebannya.
- **Dioda penyearah**: dioda flyback, di kedua ujung motor.

## circuit

Tekan **Jalankan**. Motor diam.

Pilih saklar dan centang **Saklar nyala**. Motor mulai berputar. Butuh waktu sebentar, karena ada beban yang harus digerakkan.

Matikan lagi. Motor berputar melambat sampai berhenti. Dioda menerima hentakan, jadi transistor tetap aman.

## maths

Resistor basis menentukan arus basis. Darlington butuh sekitar 1,4 V:

$$ I_B = (V − 1.4) / R_B $$

Itu sekitar {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. Transistor mengubahnya menjadi arus motor yang jauh lebih besar.

Motor yang berputar membuat tegangannya sendiri, yaitu **tegangan balik**. Tegangan ini melawan baterai. Jadi motor yang berputar menarik arus lebih kecil daripada motor yang tertahan. Saat ini motor menarik {{ I(motor) }}, dan dayanya {{ P(motor) }}.

## deeper:speed

Untuk mengubah kecepatan motor, nyalakan dan matikan dengan sangat cepat. Ini disebut **PWM**. Kalau menyala separuh waktu, motor mendapat sekitar separuh daya. Dioda jadi lebih penting lagi di sini, karena hentakan terjadi di setiap siklus.
