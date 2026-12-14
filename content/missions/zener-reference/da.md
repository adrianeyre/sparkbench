## title

En Zener-reference

## summary

En Zenerdiode holder en stabil spænding. Hver Zener har sin egen værdi, som 3,3 V, 5,1 V eller 12 V.

## complete

Zeneren holdt en stabil spænding over sig, og modstanden tog resten af de 18 V. Hver Zener holder sit eget tal: en på 3,3 V holder omkring 3,3 V, en på 12 V omkring 12 V. En TVS-diode er en robust Zener, der beskytter et kredsløb mod spændingsspidser.

## step:add-zener

Forsyningen er en **DC-forsyning** sat til 18 V. En 470 Ω-modstand fører til en tom kolonne. Tilføj en **Zenerdiode** fra den kolonne til −, omvendt: dens streg går mod modstanden. En **5,1 V Zener** er en god start. En **3,3 V**, **4,7 V**, **6,2 V**, **9,1 V**, **12 V** Zener eller en **TVS-diode** duer også. Tryk på **Kør**.

## step:add-led

Tilføj **LED'en** efter 1 kΩ-modstanden. Dens lange ben går ved modstanden. Tryk på **Kør**. LED'en lyser af den stabile spænding, Zeneren skaber.

## hint:needs-zener

Træk en Zenerdiode fra skuffen **Dele** over på brættet.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:zener-not-to-minus

Zenerens glatte ende (anoden) skal forbindes til −skinnen.

## hint:zener-not-to-resistor

Zenerens streg (katoden) skal dele kolonne med 470 Ω-modstanden.

## hint:zener-current

Zenerens strøm er ikke rigtig endnu.

## hint:zener-not-holding

Zeneren leder ikke baglæns. Dens streg skal vende mod modstanden, og forsyningen skal være 18 V.

## hint:zener-voltage

Spændingen over Zeneren er ikke rigtig endnu.

## hint:zener-high

Spændingen er for høj. Vender Zeneren rigtigt?

## hint:needs-led

Træk en LED fra skuffen **Dele** over på brættet.

## hint:led-not-in-place

LED'en går fra 1 kΩ-modstanden til −, med det lange ben ved modstanden.

## hint:led-current

LED'ens strøm er ikke rigtig endnu.

## hint:led-dark

LED'en er mørk. Vender den rigtigt?

## hint:supply-not-18

Vælg forsyningen og sæt dens **Spænding** til 18 V.

## deeper:zener-share

Omvendt opfører en Zener sig som enhver diode: den leder ved omkring 0,7 V. Den rigtige vej blokerer den, indtil spændingen over den når sin nominelle værdi, og så leder den kraftigt og holder den spænding. Modstanden tager forskellen: for en 5,1 V Zener på 18 V har 470 Ω-modstanden 12,9 V over sig, så omkring 27 mA løber.
