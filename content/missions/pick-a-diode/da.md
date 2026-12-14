## title

Vælg en diode

## summary

Mange dioder lader strømmen passere i én retning. Sæt en foran en LED og se, hvad det koster.

## complete

Dioden lod LED'en lyse og brugte lidt af batteriets spænding. Siliciumdioder som 1N4004, 1N4007 og 1N914 bruger omkring 0,7 V. Schottky-dioder og germaniumdioden bruger mindre. Hvis batteriet sad omvendt, ville enhver af dem blokere det.

## step:add-diode

En 470 Ω-modstand og en LED sidder på brættet. Tilføj en **diode** fra den røde ledning til modstanden, med stregen vendt mod modstanden. En **1N4007** er en god start. En **1N4004**, **1N914**, **UF4007**, **Schottky-diode** eller **germaniumdiode** duer også.

## step:light-led

Tilføj **LED'en** efter modstanden, med det lange ben ved modstanden og det korte ben til −. Tryk på **Kør**. LED'en lyser, og dioden bruger lidt af spændingen.

## hint:needs-diode

Træk en diode fra skuffen **Dele** over på brættet. Enhver slags duer.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:diode-not-in-place

Dioden skal pege fra + mod modstanden: dens streg (katoden) ved modstanden.

## hint:needs-led

Træk en LED fra skuffen **Dele** over på brættet.

## hint:led-not-in-place

Dioden, modstanden og LED'en skal danne én løkke: +, diode, modstand, LED, −.

## hint:led-current

LED'ens strøm er ikke rigtig endnu.

## hint:led-dark

LED'en er mørk. Tjek, at dioden og LED'en vender rigtigt.

## hint:diode-drop

Diodens spænding er ikke, hvad vi forventer.

## hint:diode-backwards

Dioden leder ikke. Dens streg (katoden) skal vende mod modstanden, væk fra batteriet.

## hint:diode-too-much

Dioden bruger alt for meget spænding. Vender den rigtigt?

## deeper:diode-families

En ensretterdiode af silicium (1N4004, 1N4007) tager omkring 0,7 V og er lavet til effekt. En lille signaldiode (1N914) tager omtrent det samme, men skifter hurtigere. En hurtig diode (UF4007) skifter endnu hurtigere. En Schottky-diode (1N5822, BAT85) spilder kun omkring 0,2 til 0,4 V, så den egner sig til lave spændinger. En germaniumdiode tager omkring 0,3 V. Alle blokerer strøm den forkerte vej.
