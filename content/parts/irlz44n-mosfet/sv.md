<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRLZ44N** är en stor N-kanals MOSFET för tunga laster. Den är en komponent för logiknivå. Det betyder att 5 V från ett Ben på kortet slår på den helt. När den är på har den mycket låg resistans, så den kan leda många ampere och hålla sig sval.

Den sitter i en TO-220-kapsel med en metallflik. Med texten mot dig och benen nedåt är benen gate, drain och source. Metallfliken är kopplad till drain.

Använd den för att koppla motorer, LED-slingor och värmeelement. Sätt den på lågsidan: sourcen till jord och lasten mellan drain och +. Sätt ett motstånd på 10 kΩ från gaten till sourcen, och ett litet motstånd mellan Benet på kortet och gaten.

En motor eller en reläspole behöver också en diod över sig, för att fånga spiken när den slås av.
