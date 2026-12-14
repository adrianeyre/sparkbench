<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **4-cifret 7-segment-display** har fire cifre i én blok på kun 12 ben. På denne version med fælles anode har hvert ciffer sit eget fælles ben (D1 til D4), forbundet til anoderne på dets otte LED'er. Segmentbenene (a til g og dp) deles af alle fire cifre.

Det er forskellen fra versionen med fælles katode: Her vælges et ciffer ved at drive dets ben **højt**, og et segment lyser, når dets ben drives **lavt**. Et program skrevet til den ene viser ikke det rigtige på den anden, før niveauerne er byttet om.

For at vise fire forskellige cifre skal du **multiplekse**: vælg ét ciffer, sæt dets segmenter, vent et par millisekunder, og gå så videre. Gøres det hurtigt nok, blander dit øje dem sammen til et stabilt tal. Sæt en modstand på hvert segmentben.

Det bruges til ure, timere og tællere.
