<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **4-cifret 7-segment-display** har fire cifre i én blok på kun 12 ben. På denne version med fælles katode har hvert ciffer sit eget fælles ben (D1 til D4), forbundet til katoderne på dets otte LED'er. Segmentbenene (a til g og dp) deles af alle fire cifre.

Så du kan ikke tænde alle fire cifre på én gang med forskellige tal. I stedet **multiplekser** du: træk ét ciffers ben lavt, sæt segmenterne til dets tal, vent et par millisekunder, og gå så videre til næste ciffer. Gøres det hurtigt nok, blander dit øje glimtene sammen, og alle fire cifre ser ud til at lyse. Det kaldes synets træghed.

Sæt en modstand på hvert segmentben, ikke på ciffer-benene, så hvert segment får den samme sikre strøm. Hvert ciffer lyser kun en fjerdedel af tiden, så det ser lidt svagere ud end et enkelt ciffer.

Det bruges til ure, timere og tællere.
