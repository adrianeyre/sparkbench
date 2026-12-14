<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **5-kanals linjesensor** er et print med fem reflekterende sensorer på række langs forkanten, alle vendt nedad. Hver sender infrarødt lys mod gulvet og måler, hvor meget der kommer tilbage, så en robot kan se, hvor en mørk linje er under den: til venstre, i midten eller til højre.

Hver kanal har to udgange. Dens analoge udgang (A1 til A5) er en spænding, der stiger over en mørk overflade og falder over en lys. Dens digitale udgang (D1 til D5) kommer fra en komparator: Den går høj over en mørk linje og lav over et lyst gulv, og kanalens lille LED lyser, mens den ser en lys overflade. Den blå trimmer indstiller følsomheden: Skru op, så tæller flere overflader som mørke. Giv den strøm fra 3,3 V eller 5 V; udgangene svinger op til forsyningen.

Den bruges på linjefølgende robotter: Læs de fem digitale udgange for at styre mod linjen, eller de analoge udgange for at finde dens midte mere præcist.
