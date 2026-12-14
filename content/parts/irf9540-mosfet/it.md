<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**IRF9540** è un MOSFET a canale P. Funziona al contrario rispetto a uno a canale N. Si accende quando il suo gate viene tirato ben sotto il suo source. Quindi commuta il lato + di un carico, e questo si chiama commutazione lato alto.

È in un corpo TO-220 con una linguetta di metallo. Con la scritta verso di te e i piedini in giù, i piedini sono gate, drain e source. La linguetta di metallo è collegata al drain.

Collega il source al + e il carico dal drain alla massa. Una resistenza dal gate al source lo tiene spento. Tira il gate circa 10 V più in basso per accenderlo.

Un pin della scheda non può farlo da solo quando l'alimentazione è sopra la tensione della scheda. Usa un piccolo MOSFET a canale N o un transistor NPN per tirare giù il gate.
