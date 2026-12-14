## title

Läs av ett batteris spänning

## summary

En spänningssensormodul krymper ett batteris spänning så att ett 5 V-kort kan läsa den. Lägg till en varning för lågt batteri.

## complete

Din batterivakt fungerar. Inuti modulen delar två motstånd batteriets spänning med fem, så 9 V blir 1,8 V på S-stiftet, som kortet kan läsa på A0. Programmet multiplicerar med fem för att skriva ut den riktiga spänningen, och tänder lysdioden när den sjunker under 7,5 V.

## step:add-led

**Spänningssensormodulen** sitter redan på Arbetsbänken, kopplad till batteriet och till kortets **A0**-stift. Lägg till en röd **LED** och ett 220 Ω-motstånd för varningen. Motståndet går från kortets **D13**-stift till lysdiodens långa ben. Det korta benet går vid den svarta kabeln. Tryck på **Kör**. Batteriet är nytt, så lysdioden förblir mörk.

## step:flatten-the-battery

Markera batteriet och sänk dess **Spänning** till 6 V, som om det höll på att ta slut. Kortet skriver ut den nya spänningen och lysdioden tänds.

## tip:flatten-the-battery

Markera batteriet och sänk sedan dess inställning **Spänning** medan kretsen kör.

## hint:needs-led

Dra en **LED** från lådan **Delar**.

## hint:short-circuit

Plussidan och minussidan är ihopkopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:s-not-on-a0

Modulens S-kabel måste nå kortets **A0**-stift. Den är redan kopplad: flytta den inte.

## hint:led-not-on-d13

Motståndet och lysdioden måste bilda en kedja från kortets **D13**-stift till den svarta kabeln. Lysdiodens långa ben vetter mot motståndet.

## hint:led-dark

Lysdioden lyser, men batteriet är nytt. Kolla lysdiodens ben.

## hint:led-lit-early

Lysdioden lyser, men batteriet är nytt. Kolla lysdiodens ben.

## hint:no-reading

Kortet har inte skrivit ut någon spänning. Tryck på **Kör** och vänta ett ögonblick.

## hint:led-lit

Lysdiodens ström är inte rätt än.

## hint:battery-still-good

Lysdioden är mörk. Markera batteriet och sänk dess **Spänning** under 7,5 V.

## deeper:divide-by-five

Modulens två motstånd är 30 kΩ och 7,5 kΩ. Det lilla tar en femtedel av spänningen. Upp till 25 V ger upp till 5 V på S, så modulen läser upp till 25 V på ett 5 V-kort. Koppla aldrig ett batteris + direkt till ett stift på ett kort.
