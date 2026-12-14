<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**IRLZ44N** è un grosso MOSFET a canale N per carichi pesanti. È un componente a livello logico. Vuol dire che 5 V da un pin della scheda lo accendono del tutto. Quando è acceso ha una resistenza bassissima, quindi può portare molti ampere e restare freddo.

È in un corpo TO-220 con una linguetta di metallo. Con la scritta verso di te e i piedini in giù, i piedini sono gate, drain e source. La linguetta di metallo è collegata al drain.

Usalo per comandare motori, strisce LED e riscaldatori. Mettilo sul lato basso: source alla massa, e il carico tra il drain e il +. Aggiungi una resistenza da 10 kΩ dal gate al source, e una piccola resistenza tra il pin della scheda e il gate.

Un motore o la bobina di un relè ha bisogno anche di un diodo ai suoi capi, per assorbire il picco quando si spegne.
