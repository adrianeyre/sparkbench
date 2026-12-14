<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**LM339** contiene quattro comparatori in un solo chip. Un comparatore controlla quale dei suoi due ingressi ha la tensione più alta e commuta la sua uscita per dirlo.

È un chip a 14 pin con una tacca o un punto che indica il pin 1. Il pin 3 va all'alimentazione positiva e il pin 12 a massa. Le sue uscite sono a collettore aperto: possono tirare verso massa ma non spingere in alto. Ogni uscita ha bisogno di una resistenza di pull-up verso l'alimentazione per dare un livello alto.

Usalo per costruire rilevatori a finestra che notano quando una tensione è troppo alta o troppo bassa, e indicatori di livello a LED.
