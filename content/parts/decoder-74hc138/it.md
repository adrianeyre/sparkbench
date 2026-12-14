<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **74HC138** è un decodificatore da 3 a 8. Ha tre ingressi di indirizzo, da A0 a A2, e otto uscite, da Ȳ0 a Ȳ7.

L'indirizzo è un numero da 0 a 7. L'uscita con quel numero va bassa, e tutte le altre restano alte. Così tre pin possono scegliere una cosa su otto.

Funziona solo quando Ē1 ed Ē2 sono bassi ed E3 è alto. Altrimenti ogni uscita è alta.

Un LED dal + tramite una resistenza a un'uscita si accende quando quell'uscita è scelta. Funziona da 2 V a 6 V.
