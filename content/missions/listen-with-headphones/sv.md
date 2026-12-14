## title

Lyssna med hörlurar

## summary

Hörlurar är så känsliga att en svag signal räcker. Ett motstånd skyddar 555:an.

## complete

Du kan höra tonen i dina hörlurar. 1 kΩ-motståndet håller strömmen låg, ungefär 5 mA, vilket räcker gott för en 16 Ω hörlursspole. En summer skulle vara tyst med så lite. En så lätt spole ger ljud även av en liten knuff.

## step:add-resistor

555-timern är klar och spelar en ton. Lägg till ett **motstånd** från timerns utgång (stift 3) till en ledig kolumn. Dess värde på 1 kΩ är helt rätt.

## step:add-phones

Lägg till **hörlurar** från motståndets fria ben till −-skenan. En **hörlur** går också bra. +-benet går till motståndet. Tryck på **Kör**.

## hint:needs-resistor

Dra ett **motstånd** från lådan **Delar**. Dess värde är 1 kΩ.

## hint:short-circuit

Plussidan och minussidan är kopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:resistor-not-on-output

Ett ben på motståndet måste dela kolumn med timerns utgång, stift 3.

## hint:needs-phones

Dra **hörlurar** eller en **hörlur** från lådan **Delar**.

## hint:phones-not-in-chain

Kedjan måste gå så här: stift 3, motståndet, hörlurarnas +-ben, hörlurarnas −-ben, −-skenan.

## hint:keep-running

Låt kretsen gå lite längre.

## hint:no-sound

Knappt någon ström går. Kontrollera hörlurarnas ben och motståndet.

## hint:stuck-on

Ström går hela tiden. Kontrollera att timern har sin kondensator.

## deeper:sensitive-coil

Hörlurar är 16 Ω och en hörlur är ungefär 32 Ω. Med 1 kΩ-motståndet är strömmen

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

Spänningen över hörlurarna är bara ungefär 70 mV. En så lätt spole flyttar en liten kon, och det är allt ditt öra behöver.
