<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **5-kanals linjesensorrekke** er et kort med fem reflekterende sensorer på rad langs fremkanten, alle vendt nedover. Hver sender infrarødt lys mot gulvet og måler hvor mye som kommer tilbake, så en robot kan se hvor en mørk linje ligger under den: til venstre, i midten eller til høyre.

Hver kanal har to utganger. Den analoge utgangen (A1 til A5) er en spenning som stiger over en mørk flate og faller over en lys. Den digitale utgangen (D1 til D5) kommer fra en komparator: den går høy over en mørk linje og lav over et lyst gulv, og den lille LED-en til kanalen lyser mens den ser en lys flate. Den blå trimmeren stiller inn følsomheten: skru opp, så regnes flere flater som mørke. Gi den strøm fra 3,3 V eller 5 V; utgangene svinger opp til forsyningsspenningen.

Den brukes på linjefølgende roboter: les de fem digitale utgangene for å styre mot linjen, eller de analoge utgangene for å finne midten mer nøyaktig.
