<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **LM317** är en regulator som du kan ställa in. Den håller 1,25 V mellan sina ben OUT och ADJ. Två motstånd bestämmer spänningen du får.

Sätt R1, ungefär 240 Ω, från OUT till ADJ. Sätt R2 från ADJ till jord. Då är OUT 1,25 V gånger (1 + R2 / R1). Med R2 på 720 Ω får du 5 V.

Inspänningen måste vara ungefär 2 V högre än utspänningen. Om den inte är det sjunker utspänningen. Chipet begränsar också sin ström till ungefär 2 A. Om det blir för varmt drar det ner sig själv tills det svalnar.

Dess ben är ADJ, OUT och IN, vilket inte är samma ordning som på en 7805. Du använder den till ett labbaggregat som du kan vrida upp och ner.
