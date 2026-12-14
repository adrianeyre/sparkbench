## title

Firestavs komparator-måler

## summary

En firedobbelt komparator tænder flere LED'er, jo højere en knap drejes op. To chips kan klare opgaven.

## complete

Din måler virker. Hver komparator stiller ét spørgsmål: er knappen over mit trin? Når den er det, trækker dens udgang lavt, og dens LED lyser. En LM339 eller en LM2901 ville klare opgaven.

## step:add-comparator

En knap og en stige af fem 10 kΩ-modstande er klar. Tilføj en **firdobbelt komparator**. En **LM339** er en god start. En **LM2901** duer også. Ben 3 går til den røde ledning og ben 12 til den sorte ledning. Dens fire −-indgange (ben 4, 6, 8 og 10) går alle til knappens midterben. Dens fire +-indgange går til stigens fire trin.

## step:add-leds

Tilføj fire **LED'er**, én fra hver 1 kΩ-modstand til sin komparators udgang. Hvert langt ben vender mod sin modstand. Tryk på **Kør**. Knappen står på 4,5 V, så de to første LED'er lyser. Vælg knappen, og skub **Knapposition** op for at tænde flere.

## hint:needs-comparator

Træk en firdobbelt komparator fra skuffen **Dele**. En LM339 er et godt valg.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den ledning, der forbinder dem.

## hint:no-power

Ben 3 skal dele kolonne med den røde ledning. Ben 12 skal dele kolonne med den sorte ledning.

## hint:input-not-on-knob

Ben 4, den første komparators −-indgang, skal dele kolonne med knappens midterben.

## hint:step-wrong

Ben 5 skal sidde på stigens første trin, cirka 1,8 V. Tjek, at chippen sidder i de rigtige kolonner.

## hint:needs-four-leds

Tilføj fire LED'er, én til hver komparatorudgang.

## hint:first-not-low

Den første udgang skal trække lavt. Tjek, at LED'ens korte ben sidder på udgangen, og at knappen står på 4,5 V.

## hint:second-not-low

Den anden udgang skal trække lavt. Tjek, at LED'ens korte ben sidder på udgangen, og at knappen står på 4,5 V.

## hint:third-not-off

Den tredje udgang skal være slukket, for dens trin ligger på 5,4 V, over knappen. Tjek, at **Knapposition** står i midten.

## deeper:pull-low

En komparatorudgang kan kun trække ned. Dens LED hænger fra den røde ledning til udgangen, så LED'en lyser, når udgangen trækker lavt. Det sker, når knappen (−) er over trinnet (+). Stigen giver trin ved 1,8, 3,6, 5,4 og 7,2 V. Ved 4,5 V er to trin passeret.
