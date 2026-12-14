## title

En PTC kapar strömmen

## summary

En PTC-termistor gör motsatsen till en NTC: den får högre resistans när den blir varm. Använd den för att skydda en LED.

## complete

Ditt skydd fungerar. En kall PTC är bara 1 kΩ, så LED:en tar ungefär 5 mA. När PTC:n värms upp till 100 °C stiger dess resistans till över 5 kΩ, och strömmen faller till ungefär 1 mA. Så skyddar en PTC en krets: mer värme ger mindre ström, så den svalnar igen.

## step:add-ptc

Lägg till en **PTC-termistor**. Ena benet går vid den röda kabeln och det andra vid 470 Ω-motståndet. Tryck på **Kör**. Den är kall, så LED:en lyser.

## step:heat-it

Markera PTC:n och höj **Temperatur** till 100 °C. Dess resistans stiger, så LED-strömmen faller under 2 mA.

## tip:heat-it

Markera PTC-termistorn och skjut sedan **Temperatur** uppåt medan Kretsen går.

## hint:needs-ptc

Dra en **PTC-termistor** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:ptc-not-in-loop

PTC:n, motståndet och LED:en måste bilda en enda slinga från den röda kabeln till den svarta kabeln.

## hint:led-glow

LED-strömmen är inte rätt än.

## hint:led-dim

LED:en är svag eller mörk. Kontrollera att PTC:n sitter i slingan och inte är en Kabel.

## hint:led-weak

LED-strömmen är inte tillräckligt låg än.

## hint:ptc-still-cool

Strömmen är fortfarande hög. Markera PTC:n och höj **Temperatur** till 100 °C.

## deeper:ptc-fuse

Många PTC-delar är återställbara säkringar. För mycket ström värmer dem, deras resistans hoppar upp och strömmen faller till en ström. När felet försvinner och delen svalnar fungerar den igen. Den simulerade PTC:n här stiger från 1 kΩ vid 25 °C till ungefär 5 kΩ vid 100 °C.
