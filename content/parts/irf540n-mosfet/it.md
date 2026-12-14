<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**IRF540N** è un grosso MOSFET a canale N che può commutare carichi fino a 100 V. Non è un componente a livello logico.

È in un corpo TO-220 con una linguetta di metallo. Con la scritta verso di te e i piedini in giù, i piedini sono gate, drain e source. La linguetta di metallo è collegata al drain.

Ecco il trucco. Ha bisogno di circa 10 V sul gate per accendersi del tutto. Da un pin di una scheda a 5 V o 3,3 V è acceso solo in parte, quindi spreca potenza e si scalda. Pilotalo da 10 V o 12 V, oppure scegli un MOSFET a livello logico come l'IRLZ44N.
