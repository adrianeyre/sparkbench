<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP23017** dodaje szesnaście pinów przez I2C, w dwóch portach po osiem: **GPA0**–**GPA7** i **GPB0**–**GPB7**. Każdy pin może być wejściem lub wyjściem, a każde wejście może włączyć słaby rezystor podciągający, więc przycisk do masy nie potrzebuje niczego więcej.

Wyjścia działają w obie strony i mogą zapalić diodę LED z każdej strony. **INTA** i **INTB** informują płytkę, gdy wejście się zmieni, i pamiętają, który pin się zmienił i jak wyglądał wtedy port.

**A0**, **A1** i **A2** ustalają jego adres od 0x20 do 0x27. **RESET** musi być trzymany w stanie HIGH, inaczej układ zostaje w resecie i niczego nie odpowiada. Działa od 1,8 V do 5,5 V.

Używa się go do dużych paneli przycisków, rzędów diod LED i wszystkiego, co potrzebuje więcej pinów, niż ma płytka.
