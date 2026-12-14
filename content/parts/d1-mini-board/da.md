<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i D1 mini-stil** er et lille ESP8266-Wi-Fi-board, omtrent på størrelse med et frimærke. Wi-Fi-chippen og dens flashhukommelse sidder under en metaldåse direkte på boardet. Det arbejder ved 3,3 V, med benene D0 til D8, én analog indgang (A0) og 5 V- og 3,3 V-ben til resten af dit kredsløb.

Dets blå LED sidder på D4 og lyser, når det ben er LOW. Du programmerer det i C eller MicroPython. For at spare på batteriet kan det gå i dyb søvn, men det vågner kun igen, hvis du forbinder D0 til RST: Når søvnen slutter, sender D0 en LOW-puls og nulstiller boardet.

Brug det til Wi-Fi-sensorer, der vågner, sender en måling og går i seng igen. I Sparkbench er netværket et foregivet netværk inde i din browser.
