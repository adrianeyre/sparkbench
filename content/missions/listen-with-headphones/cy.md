## title

Gwrando gyda chlustffonau

## summary

Mae clustffonau a chlustffonau bach mor sensitif nes bod signal gwan yn ddigon. Mae gwrthydd yn cadw'r 555 yn ddiogel.

## complete

Gelli di glywed y nodyn yn dy glustffonau. Mae'r gwrthydd 1 kΩ yn cadw'r cerrynt yn isel, tua 5 mA, sy'n fwy na digon ar gyfer coil clustffon 16 Ω. Byddai swnyn yn aros yn dawel gyda chyn lleied. Mae coil mor ysgafn yn gwneud sain hyd yn oed o wthiad bach.

## step:add-resistor

Mae'r amserydd 555 yn barod ac yn gwneud nodyn. Ychwanega **wrthydd** o allbwn yr amserydd (pin 3) i golofn rydd. Mae ei werth 1 kΩ yn berffaith.

## step:add-phones

Ychwanega **glustffonau** o goes rydd y gwrthydd i'r rheilen −. Bydd **clustffon bach** yn gwneud y tro hefyd. Mae'r goes + yn mynd at y gwrthydd. Gwasga **Rhedeg**.

## hint:needs-resistor

Llusga **wrthydd** o'r drôr **Rhannau**. Ei werth yw 1 kΩ.

## hint:short-circuit

Mae'r ochrau + a − wedi'u huno'n uniongyrchol. Tynna'r wifren sy'n eu huno.

## hint:resistor-not-on-output

Mae'n rhaid i un goes o'r gwrthydd rannu colofn ag allbwn yr amserydd, pin 3.

## hint:needs-phones

Llusga **glustffonau** neu **glustffon bach** o'r drôr **Rhannau**.

## hint:phones-not-in-chain

Mae'n rhaid i'r gadwyn fynd: pin 3, y gwrthydd, coes + y clustffonau, coes − y clustffonau, y rheilen −.

## hint:keep-running

Cadwa'r Cylched i redeg ychydig yn hirach.

## hint:no-sound

Prin fod unrhyw gerrynt yn llifo. Gwiria goesau'r clustffonau a'r gwrthydd.

## hint:stuck-on

Mae cerrynt yn llifo drwy'r amser. Gwna'n siŵr fod gan yr amserydd ei gynhwysydd.

## deeper:sensitive-coil

Mae clustffonau yn 16 Ω ac mae clustffon bach tua 32 Ω. Gyda'r gwrthydd 1 kΩ y cerrynt yw

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

Dim ond tua 70 mV yw'r foltedd ar draws y clustffonau. Mae coil mor ysgafn yn symud côn bach, sef y cyfan sydd ei angen ar dy glust.
