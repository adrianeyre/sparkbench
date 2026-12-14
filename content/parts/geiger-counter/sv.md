<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **geigermätare** räknar joniserande strålning. Dess långa geiger–müllerrör av glas är fyllt med gas vid 400 V: varje partikel som passerar ger en pytteliten lavin av ström, som kortet gör om till ett klick i summern, en blinkning i lysdioden och en puls på utgången.

Dess kontaktlist med tre stift har GND, 5V och VIN. Trots namnet är VIN utgången: med pull-up går den låg i ungefär 100 µs för varje räkning. Koppla den till en Pinne på kortet och räkna de fallande flankerna med ett avbrott. Räkningarna kommer slumpmässigt: ungefär 151,5 per minut för varje µSv/h, så bakgrundsstrålningen (ungefär 0,1 µSv/h) ger runt 15 per minut.

Ställ in **Strålningsnivå** i µSv/h under en Körning.
