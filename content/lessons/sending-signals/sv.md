## title

Skicka signaler

## summary

Ett kort skickar ett meddelande i blixtar av infrarött ljus, och ett annat läser det.

## overview

En tv-fjärrkontroll har ingen kabel till tv:n. Den skickar sitt meddelande som blixtar av **infrarött ljus**. Du kan inte se det, men tv:n kan.

Blixtarna är inte slumpmässiga. De bildar ett mönster av korta och långa pauser. Det är en kod. Sändaren gör koden och mottagaren läser tillbaka den. Båda måste vara överens om koden. Fjärrkontroller använder ofta en som heter **NEC**.

Mottagaren är en liten del med en sensor och ett chip i ett. Den ignorerar jämnt ljus och lyssnar efter mönstret. Den skickar det rena resultatet till ett ben på ett kort.

## components

- **Batteri**: 9 V, till båda korten.
- **Sändarkort**: en mikrokontroller med ett program. Det skickar knapparna 1, 2 och 3, en per sekund.
- **Motstånd**: 220 Ω, för att hålla den infraröda lysdioden säker.
- **Infraröd LED**: skickar blixtarna.
- **IR-mottagare**: läser blixtarna.
- **Mottagarkort**: en andra mikrokontroller. Dess program läser varje meddelande och växlar lysdioden.
- **Lysdiod och motstånd**: gul, med 330 Ω.

## circuit

Tryck på **Kör** och öppna **Seriemonitor** för mottagarkortet. Varje sekund visar det en ny knapp: 12, 24 och 94.

Varje gång växlar den gula lysdioden. Ingen kabel förbinder de två kortens signaler. Meddelandet korsar gapet som ljus.

Markera varje kort för att läsa dess program. Vänd den infraröda lysdioden fel väg och inget kommer fram.

## maths

Den infraröda lysdioden har ungefär 1,2 V över sig. Motståndet tar resten av 5 V-benet:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

Koden skickas med ungefär 38 000 blixtar i sekunden. Det är **bärvågen**. Mottagaren lyssnar bara efter den hastigheten. Så en lampa eller solen lurar den inte.

Ett NEC-meddelande har 32 bitar. Varje bit tar ungefär 1,1 till 2,2 ms. Så ett meddelande varar ungefär {{ 32 * 0.00169 : s }}.

## deeper:other-ways

Ljus är bara ett sätt att skicka en signal. Två kort kan också prata över kablar. Det kallas **seriellt**, med en kabel för varje riktning. Radio gör det utan kablar och utan fri sikt. Alla gör samma jobb. En sändare gör om ett meddelande till ett mönster, och en mottagare gör om mönstret till meddelandet igen.
