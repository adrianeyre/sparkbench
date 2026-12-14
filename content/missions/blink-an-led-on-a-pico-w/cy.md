## title

Fflachio LED ar Pico W

## summary

Mae gan fwrdd arddull Pico W Wi-Fi, ac mae ei LED bach ei hun yn hongian oddi ar y sglodyn Wi-Fi. Cysyllta ail LED i pin GP15 a gwylia'r ddau yn cymryd eu tro.

## complete

Mae'r ddau LED yn cymryd eu tro. Mae'r Rhaglen ar y Pico W yn gosod ei LED ei hun a phin GP15 i'r gwrthwyneb bob hanner eiliad. Does gan y LED ei hun ddim rhif pin: mae'n eistedd ar y sglodyn Wi-Fi, felly mae MicroPython yn ei alw'n Pin("LED"). Mae angen gwrthydd ar dy LED di, oherwydd does gan bin ddim ffordd o gyfyngu ei gerrynt ei hun.

## step:add-led

Mae'r **bwrdd arddull Pico W** ar y **Fainc** gyda'i Raglen wedi'i llwytho. Dewisa ef a darllen y Rhaglen. Ychwanega **wrthydd** o'r pin **GP15** i goes hir **LED** (yr anod). Rho goes fer y LED yng ngholofn pin **GND** y bwrdd. Gwasga **Awgrym** i weld ble maen nhw'n mynd.

## step:run

Gwasga **Rhedeg**. Gwylia dy LED di a'r un bach ar y bwrdd. Maen nhw'n cymryd eu tro.

## tip:run

Gwasga **Rhedeg** a gwylia'r ddau LED yn cymryd eu tro.

## hint:needs-led

Llusga **LED** o'r drôr **Rhannau**.

## hint:needs-resistor

Llusga **wrthydd** o'r drôr **Rhannau**.

## hint:led-not-wired

Rhaid i'r gwrthydd a'r LED wneud un llwybr o pin **GP15** y bwrdd i'w pin **GND**. Rhaid i goes hir y LED (yr anod) wynebu'r gwrthydd.

## hint:led-dark

Gwasga **Rhedeg** ac aros eiliad. Mae'r LED yn tywynnu tra bo'r bwrdd yn dal GP15 yn uchel.

## deeper:why-resistor

Mae pin ar y bwrdd yn rhoi 3.3 V. Mae LED coch yn gostwng tua 2 V, felly mae'r gwrthydd yn cymryd y gweddill:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

Mae hynny'n ddigon llachar ac yn ddiogel. Ni all pin roi llawer mwy na 12 mA, felly mae'r gwrthydd hefyd yn cadw'r bwrdd yn hapus.
