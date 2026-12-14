## title

Et batteri, der bliver træt

## summary

Et batteripakke får en LED til at lyse. Se, hvad der sker med skæret, når batteriet løber tør.

## complete

LED'en blev svagere, da spændingen faldt. Celler og batterier starter på fuld spænding og dykker langsomt, når de bruges. Alle batterier opfører sig sådan: AA, AAA, 18650, LiPo eller blybatteri. Pakken er det røde par + og −, der driver printet.

## step:add-lamp

En pakke med fire **AA**-celler driver printet. Tilføj en **modstand** og en **rød LED** efter hinanden fra +-skinnen til −-skinnen. Sæt modstanden til 470 Ω. Sæt LED'ens lange ben ved modstanden. Tryk på **Kør**.

## step:run-down

Lad nu batteriet løbe tør. Markér batteriet og sæt dets **Spænding** til 4,5 V, som om det næsten er fladt. Tryk på **Kør**. LED'en er svagere. Alle batterier kan løbe tør på den måde, hvad enten det er et **AA**-, et **LiPo**- eller et **bly**-batteri.

## tip:run-down

Markér batteriet, sæt **Spænding** til 4,5 V og tryk på **Kør**.

## hint:needs-resistor

Træk en **modstand** fra skuffen **Dele** over på printet.

## hint:needs-led

Træk en **LED** fra skuffen **Dele** over på printet.

## hint:short-circuit

Plussiden og minussiden er forbundet direkte. Fjern ledningen, der forbinder dem.

## hint:battery-voltage

Batteriet skal give omkring 6 V. Markér det og tjek, at dets **Spænding** er tilbage på startværdien.

## hint:led-current

LED'ens strøm er ikke rigtig. Er modstanden sat til 470 Ω?

## hint:led-dark

LED'en er mørk. Vender den rigtigt, og sidder modstanden i serie med den?

## hint:led-too-bright

Der løber for meget strøm gennem LED'en. Er modstanden sat til 470 Ω?

## hint:battery-sag

Markér batteriet og sæt dets **Spænding** til 4,5 V.

## hint:battery-full

Batteriet er stadig fuldt. Sæt dets **Spænding** ned til 4,5 V.

## hint:led-dimmer

LED'ens strøm er ikke rigtig. Er modstanden stadig 470 Ω?

## hint:led-still-bright

LED'en lyser stadig kraftigt. Sæt batteriets **Spænding** ned til 4,5 V.

## deeper:voltage-and-size

Celler lægger sig sammen, når du sætter dem i række. Hver AA giver 1,5 V, så fire giver 6 V og otte giver 12 V. En større celle, som en D, er stadig 1,5 V. Den holder bare længere, fordi den rummer mere energi.

## deeper:ohms-law

Modstanden får batteriets spænding minus LED'ens 2 V. Ved 6 V er det 4 V, så 4 ÷ 470 giver omkring 8,5 mA. Ved 4,5 V er det 2,5 ÷ 470, omkring 5 mA.
