## title

Mørkelys på en dobbelt operationsforstærker

## summary

Enhver dobbelt operationsforstærker kan fungere som komparator. Brug en til at tænde en LED, når en lyssensor ser mørke.

## complete

Dit mørkelys virker. Operationsforstærkeren har ingen tilbagekobling, så den spørger bare, hvilken indgang der er højest. Når lyssensorens side stiger over drejeknappens side, hopper udgangen op, og LED'en tænder. En LM358, TL072, NE5532, MCP6002 eller LM2904 kunne alle klare det job.

## step:add-op-amp

Dette print kører på 5 V. Tilføj en **dobbelt operationsforstærker**. En **LM358** er en god start. En **TL072**, **NE5532**, **MCP6002** eller **LM2904** dur også. Tæl benene fra hakket: ben 8 går til den røde ledning og ben 4 til den sorte. Ben 3 (+) går ved lyssensoren. Ben 2 (−) går ved drejeknappens midterben. Tryk på **Kør**.

## step:add-led

Tilføj en **LED** fra 330 Ω-modstanden til den sorte ledning. Dens lange ben vender mod modstanden. Tryk på **Kør**. Rummet er lyst, så LED'en er slukket. Markér lyssensoren og skub **Lysniveau** ned til 1 lux.

## hint:needs-op-amp

Træk en dobbelt operationsforstærker fra skuffen **Dele**. En LM358 er et godt valg.

## hint:short-circuit

Plussiden og minussiden er forbundet direkte. Fjern ledningen, der forbinder dem.

## hint:no-power

Ben 8 skal dele kolonne med den røde ledning. Ben 4 skal dele kolonne med den sorte ledning.

## hint:plus-not-on-sensor

Ben 3 (+-indgangen på den første operationsforstærker) skal dele kolonne med lyssensoren.

## hint:minus-not-on-knob

Ben 2 (−-indgangen på den første operationsforstærker) skal dele kolonne med drejeknappens midterben.

## hint:led-not-on-output

Modstanden og LED'en skal danne en kæde fra ben 1, udgangen, til den sorte ledning. LED'ens lange ben vender mod modstanden.

## hint:led-current

LED'en gør ikke det, den skal, endnu.

## hint:still-bright

LED'en er mørk. Gør det mørkt: markér lyssensoren og sænk **Lysniveau**, mens kredsløbet kører.

## deeper:low-supply

Alle dobbelte operationsforstærkere her har de samme otte ben, så de kan byttes frit. Tjek dog forsyningen. MCP6002 er en 5,5 V-komponent. Den ville tage skade af 9 V. Derfor kører dette print på 5 V, som alle dem accepterer. MCP6002 kan også svinge sin udgang næsten helt ud til hver skinne. En LM358 eller LM2904 stopper omkring 1,5 V under forsyningen.
